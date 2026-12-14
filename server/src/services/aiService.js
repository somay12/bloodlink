import Anthropic from '@anthropic-ai/sdk';
import BloodRequest from '../models/BloodRequest.js';
import Camp from '../models/Camp.js';
import User from '../models/User.js';
import assistantPrompt from '../config/assistantPrompt.js';
import systemPrompt from '../ai/systemPrompt.js';
import { checkEligibility } from '../utils/eligibility.js';
import escapeRegex from '../utils/escapeRegex.js';

const DEFAULT_MODEL = 'claude-sonnet-5-5';
const MAX_REPLY_LENGTH = 1000;
const PROVIDER_TIMEOUT_MS = 20_000;
const AI_CHAT_TIMEOUT_MS = 30_000;
const MAX_TOOL_ROUNDS = 4;
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_PATTERN = /(?:\+?\d[\d\s().-]{6,}\d)/g;
let client;
let configuredApiKey;
let aiChatClient;
let aiChatApiKey;

class AssistantServiceError extends Error {
  constructor(status, publicMessage, code, details = null) {
    super(publicMessage);
    this.name = 'AssistantServiceError';
    this.status = status;
    this.publicMessage = publicMessage;
    this.code = code;
    this.details = details;
  }
}

class AiChatError extends Error {
  constructor(status, publicMessage, code, details = null) {
    super(publicMessage);
    this.name = 'AiChatError';
    this.status = status;
    this.publicMessage = publicMessage;
    this.code = code;
    this.details = details;
  }
}

const providerErrorDetails = (error) => ({
  providerStatus: typeof error?.status === 'number' ? error.status : null,
  providerMessage: typeof error?.message === 'string' ? error.message.slice(0, 500) : null,
  providerName: typeof error?.name === 'string' ? error.name : null,
});

const getConfiguredValue = (value) => {
  const configuredValue = value?.trim();
  return configuredValue && !/^your[-_ ]/i.test(configuredValue)
    ? configuredValue
    : null;
};

const getProvider = () => {
  const provider = (process.env.AI_PROVIDER?.trim() || 'gemini').toLowerCase();
  if (provider !== 'anthropic' && provider !== 'gemini') {
    throw new AssistantServiceError(
      503,
      'The assistant is temporarily unavailable. Please try again later.',
      'unsupported_provider'
    );
  }
  return provider;
};

const getApiKey = (provider) => {
  const apiKey = getConfiguredValue(
    provider === 'gemini' ? process.env.GEMINI_API_KEY : process.env.ANTHROPIC_API_KEY
  );
  if (!apiKey) {
    throw new AssistantServiceError(
      503,
      'The assistant is not configured yet. Please try again later.',
      'missing_api_key'
    );
  }
  return apiKey;
};

const getAnthropicClient = (apiKey) => {
  if (!client || configuredApiKey !== apiKey) {
    client = new Anthropic({ apiKey, timeout: PROVIDER_TIMEOUT_MS, maxRetries: 0 });
    configuredApiKey = apiKey;
  }

  return client;
};

const getGeminiModel = () => {
  const model = getConfiguredValue(process.env.GEMINI_MODEL);
  if (!model) {
    throw new AssistantServiceError(
      503,
      'The assistant is not configured yet. Please try again later.',
      'missing_model'
    );
  }
  return model;
};

const safePublicValue = (value, maxLength = 100) => String(value || '')
  .replace(EMAIL_PATTERN, '[redacted]')
  .replace(PHONE_PATTERN, '[redacted]')
  .replace(/[\r\n\t]+/g, ' ')
  .replace(/\s{2,}/g, ' ')
  .trim()
  .slice(0, maxLength);

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'date unavailable';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const getLiveDataContext = async (messages) => {
  const latestUserMessage = [...messages].reverse().find((message) => message.role === 'user')?.content || '';
  const wantsUrgentRequests = /\burgent\b|\bcritical requests?\b|\bemergency requests?\b|\bopen requests?\b|\brequests? near\b|\bany requests?\b/i
    .test(latestUserMessage);
  const wantsCamps = /\bcamps?\b|\bdonation events?\b/i.test(latestUserMessage);

  if (!wantsUrgentRequests && !wantsCamps) return '';

  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [requests, camps] = await Promise.all([
      wantsUrgentRequests
        ? BloodRequest.find({
            status: 'open',
            urgency: { $in: ['critical', 'urgent'] },
            neededBy: { $gte: new Date() },
          })
          .select('bloodGroup city hospital urgency neededBy')
          .sort({ urgency: 1, neededBy: 1 })
          .limit(3)
          .lean()
        : [],
      wantsCamps
        ? Camp.find({ date: { $gte: startOfToday } })
          .select('title date venue city')
          .sort({ date: 1 })
          .limit(3)
          .lean()
        : [],
    ]);

    const sections = [];
    if (wantsUrgentRequests) {
      const entries = requests.length
        ? requests.map((request) => (
          `- ${safePublicValue(request.urgency)}; ${safePublicValue(request.bloodGroup)}; `
          + `${safePublicValue(request.hospital)}; ${safePublicValue(request.city)}; `
          + `needed by ${formatDate(request.neededBy)}`
        ))
        : ['- No urgent open requests are currently listed.'];
      sections.push(`Urgent requests (public fields only):\n${entries.join('\n')}`);
    }

    if (wantsCamps) {
      const entries = camps.length
        ? camps.map((camp) => (
          `- ${safePublicValue(camp.title)}; ${formatDate(camp.date)}; `
          + `${safePublicValue(camp.venue)}, ${safePublicValue(camp.city)}`
        ))
        : ['- No upcoming camps are currently listed.'];
      sections.push(`Upcoming camps (public fields only):\n${entries.join('\n')}`);
    }

    return `Live BloodLink listings:\n${sections.join('\n')}`;
  } catch {
    throw new AssistantServiceError(
      503,
      'I cannot check live BloodLink listings right now. Please try again shortly.',
      'live_data_unavailable'
    );
  }
};

const mapProviderError = (error) => {
  const details = providerErrorDetails(error);
  if (
    error?.name === 'APIConnectionTimeoutError'
    || error?.name === 'TimeoutError'
    || error?.name === 'AbortError'
  ) {
    return new AssistantServiceError(
      504,
      'The assistant took too long to respond. Please try again.',
      'provider_timeout',
      details
    );
  }
  if (error?.status === 429) {
    return new AssistantServiceError(
      429,
      'The assistant is busy right now. Please wait a moment and try again.',
      'provider_rate_limited',
      details
    );
  }
  if (error?.status === 401 || error?.status === 403) {
    return new AssistantServiceError(
      503,
      'The assistant is temporarily unavailable. Please try again later.',
      'provider_auth_error',
      details
    );
  }
  if (error?.status >= 500) {
    return new AssistantServiceError(
      502,
      'The assistant service is temporarily unavailable. Please try again.',
      'provider_server_error',
      details
    );
  }
  if (error?.name === 'APIConnectionError' || error instanceof TypeError) {
    return new AssistantServiceError(
      503,
      'The assistant is temporarily unavailable. Please try again later.',
      'provider_connection_error',
      details
    );
  }
  return new AssistantServiceError(
    502,
    'I could not complete that reply. Please try again.',
    'provider_request_error',
    details
  );
};

const getAiChatClient = () => {
  const apiKey = getConfiguredValue(process.env.ANTHROPIC_API_KEY);
  if (!apiKey) {
    throw new AiChatError(
      503,
      'The BloodLink Assistant is not available right now. Please try again later.',
      'missing_api_key'
    );
  }

  if (!aiChatClient || aiChatApiKey !== apiKey) {
    aiChatClient = new Anthropic({
      apiKey,
      timeout: AI_CHAT_TIMEOUT_MS,
      maxRetries: 0,
    });
    aiChatApiKey = apiKey;
  }

  return aiChatClient;
};

const toolDefinitions = [
  {
    name: 'search_donors',
    description: 'Find available donors by blood group and city. Returns public fields only.',
    input_schema: {
      type: 'object',
      properties: {
        bloodGroup: { type: 'string', enum: bloodGroups },
        city: { type: 'string', minLength: 1, maxLength: 100 },
      },
      required: ['bloodGroup', 'city'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_upcoming_camps',
    description: 'List upcoming BloodLink donation camps, optionally by city.',
    input_schema: {
      type: 'object',
      properties: { city: { type: 'string', minLength: 1, maxLength: 100 } },
      additionalProperties: false,
    },
  },
  {
    name: 'get_open_requests',
    description: 'List open blood requests using public request fields only.',
    input_schema: {
      type: 'object',
      properties: {
        bloodGroup: { type: 'string', enum: bloodGroups },
        city: { type: 'string', minLength: 1, maxLength: 100 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'check_eligibility',
    description: 'Check general eligibility guidance using age, weight and days since last donation.',
    input_schema: {
      type: 'object',
      properties: {
        age: { type: 'integer', minimum: 0, maximum: 120 },
        weight: { type: 'number', minimum: 0, maximum: 500 },
        daysSinceLastDonation: { type: 'number', minimum: 0, maximum: 36500 },
      },
      required: ['age', 'weight'],
      additionalProperties: false,
    },
  },
];

const cleanToolText = (value, maxLength = 200) => String(value || '')
  .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
  .replace(EMAIL_PATTERN, '[redacted]')
  .replace(PHONE_PATTERN, '[redacted]')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, maxLength);

const validateToolInput = (input, allowedKeys, requiredKeys = []) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Tool input must be an object.');
  }
  if (Object.keys(input).some((key) => !allowedKeys.includes(key))) {
    throw new Error('Tool input contains unsupported fields.');
  }
  if (requiredKeys.some((key) => !Object.prototype.hasOwnProperty.call(input, key))) {
    throw new Error('Tool input is missing required fields.');
  }
};

const getSafeCityFilter = (city) => {
  if (city === undefined) return null;
  if (typeof city !== 'string' || !city.trim() || city.length > 100) {
    throw new Error('City must be a non-empty string of at most 100 characters.');
  }
  const safeCity = cleanToolText(city, 100);
  if (!safeCity) throw new Error('City must be a non-empty string of at most 100 characters.');
  return new RegExp(escapeRegex(safeCity), 'i');
};

const executeAiTool = async (name, input) => {
  try {
    if (name === 'search_donors') {
      validateToolInput(input, ['bloodGroup', 'city'], ['bloodGroup', 'city']);
      if (!bloodGroups.includes(input.bloodGroup)) {
        throw new Error('Blood group is invalid.');
      }
      const city = getSafeCityFilter(input.city);
      const filter = {
        role: 'donor',
        isBlocked: false,
        isAvailable: true,
        bloodGroup: input.bloodGroup,
        city,
      };
      const [count, donors] = await Promise.all([
        User.countDocuments(filter),
        User.find(filter)
          .select('name bloodGroup city isAvailable')
          .sort({ name: 1 })
          .limit(5)
          .lean(),
      ]);
      return {
        count,
        donors: donors.map((donor) => ({
          firstName: cleanToolText(donor.name.split(/\s+/)[0], 50),
          bloodGroup: cleanToolText(donor.bloodGroup, 10),
          city: cleanToolText(donor.city, 100),
          availability: Boolean(donor.isAvailable),
        })),
      };
    }

    if (name === 'get_upcoming_camps') {
      validateToolInput(input, ['city']);
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const filter = { date: { $gte: startOfToday } };
      const city = getSafeCityFilter(input.city);
      if (city) filter.city = city;
      const camps = await Camp.find(filter)
        .select('title venue city date timeSlot')
        .sort({ date: 1 })
        .limit(5)
        .lean();
      return {
        camps: camps.map((camp) => ({
          title: cleanToolText(camp.title),
          venue: cleanToolText(camp.venue),
          city: cleanToolText(camp.city, 100),
          date: camp.date instanceof Date ? camp.date.toISOString() : camp.date,
          timeSlot: cleanToolText(camp.timeSlot, 100),
        })),
      };
    }

    if (name === 'get_open_requests') {
      validateToolInput(input, ['bloodGroup', 'city']);
      const filter = { status: 'open', neededBy: { $gte: new Date() } };
      if (input.bloodGroup !== undefined) {
        if (!bloodGroups.includes(input.bloodGroup)) throw new Error('Blood group is invalid.');
        filter.bloodGroup = input.bloodGroup;
      }
      const city = getSafeCityFilter(input.city);
      if (city) filter.city = city;
      const requests = await BloodRequest.find(filter)
        .select('bloodGroup city hospital urgency neededBy')
        .sort({ neededBy: 1 })
        .limit(5)
        .lean();
      return {
        requests: requests.map((request) => ({
          bloodGroup: cleanToolText(request.bloodGroup, 10),
          city: cleanToolText(request.city, 100),
          hospital: cleanToolText(request.hospital),
          urgency: cleanToolText(request.urgency, 20),
          neededBy: request.neededBy instanceof Date
            ? request.neededBy.toISOString()
            : request.neededBy,
        })),
      };
    }

    if (name === 'check_eligibility') {
      validateToolInput(
        input,
        ['age', 'weight', 'daysSinceLastDonation'],
        ['age', 'weight']
      );
      if (!Number.isInteger(input.age) || input.age < 0 || input.age > 120) {
        throw new Error('Age must be a whole number from 0 to 120.');
      }
      if (typeof input.weight !== 'number' || !Number.isFinite(input.weight)
        || input.weight < 0 || input.weight > 500) {
        throw new Error('Weight must be a number from 0 to 500 kg.');
      }
      if (input.daysSinceLastDonation !== undefined
        && (typeof input.daysSinceLastDonation !== 'number'
          || !Number.isFinite(input.daysSinceLastDonation)
          || input.daysSinceLastDonation < 0
          || input.daysSinceLastDonation > 36500)) {
        throw new Error('Days since last donation must be a non-negative number.');
      }
      const dob = new Date();
      const currentMonth = dob.getMonth();
      dob.setFullYear(dob.getFullYear() - input.age);
      if (dob.getMonth() !== currentMonth) dob.setDate(0);
      const lastDonationDate = input.daysSinceLastDonation === undefined
        ? undefined
        : new Date(Date.now() - input.daysSinceLastDonation * DAY_IN_MS);
      const result = checkEligibility({
        dob,
        weight: input.weight,
        lastDonationDate,
      });
      return { eligible: result.eligible, reasons: result.reasons };
    }

    throw new Error('Unknown tool requested.');
  } catch (error) {
    const isInputError = error instanceof Error
      && /^(Tool input|Tool input contains|Tool input is missing|City must|Blood group is|Age must|Weight must|Days since|Unknown tool)/.test(error.message);
    if (isInputError) return { error: error.message, is_error: true };
    return {
      error: 'This BloodLink information is temporarily unavailable.',
      is_error: true,
    };
  }
};

const mapAiChatError = (error) => {
  const details = providerErrorDetails(error);
  if (
    error?.name === 'APIConnectionTimeoutError'
    || error?.name === 'TimeoutError'
    || error?.name === 'AbortError'
  ) {
    return new AiChatError(504, 'The assistant took too long to respond. Please try again.', 'timeout', details);
  }
  if (error?.status === 429) {
    return new AiChatError(429, 'The assistant is receiving too many requests. Please wait a moment and try again.', 'rate_limited', details);
  }
  if (error?.status === 529 || error?.name === 'OverloadedError') {
    return new AiChatError(503, 'The assistant is busy right now. Please try again shortly.', 'overloaded', details);
  }
  if (error?.status === 401 || error?.status === 403) {
    return new AiChatError(503, 'The assistant is not available right now. Please try again later.', 'provider_auth_error', details);
  }
  if (error?.name === 'APIConnectionError' || error instanceof TypeError) {
    return new AiChatError(503, 'The assistant is temporarily unavailable. Please try again later.', 'provider_connection_error', details);
  }
  return new AiChatError(502, 'The assistant could not complete your request. Please try again.', 'provider_error', details);
};

const createAiChatReply = async (messages) => {
  const anthropic = getAiChatClient();
  const conversation = messages.map(({ role, content }) => ({ role, content }));
  const model = getConfiguredValue(process.env.ANTHROPIC_MODEL) || DEFAULT_MODEL;

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round += 1) {
      const response = await anthropic.messages.create({
        model,
        max_tokens: 700,
        system: systemPrompt,
        ...(round < MAX_TOOL_ROUNDS ? { tools: toolDefinitions } : {}),
        messages: conversation,
      });
      const toolUses = response.content.filter((block) => block.type === 'tool_use');
      if (toolUses.length === 0) {
        const reply = response.content
          .filter((block) => block.type === 'text')
          .map((block) => block.text)
          .join('\n')
          .trim();
        if (!reply) {
          throw new AiChatError(
            502,
            'The assistant could not complete your request. Please try again.',
            'empty_response'
          );
        }
        return reply;
      }

      if (round === MAX_TOOL_ROUNDS) break;

      conversation.push({ role: 'assistant', content: response.content });
      const toolResults = await Promise.all(toolUses.map(async (toolUse) => {
        const result = await executeAiTool(toolUse.name, toolUse.input);
        const isError = result.is_error === true;
        const resultContent = isError ? { error: result.error } : result;
        return {
          type: 'tool_result',
          tool_use_id: toolUse.id,
          content: JSON.stringify(resultContent),
          ...(isError ? { is_error: true } : {}),
        };
      }));
      conversation.push({ role: 'user', content: toolResults });
    }
  } catch (error) {
    throw mapAiChatError(error);
  }

  throw new AiChatError(
    502,
    'The assistant could not complete your request. Please try again.',
    'tool_round_limit'
  );
};

const createGeminiReply = async (apiKey, model, system, messages) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((message) => ({
            role: message.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: message.content }],
          })),
          generationConfig: { maxOutputTokens: 400 },
        }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      let detail = '';
      try {
        const body = await response.json();
        detail = typeof body?.error?.message === 'string'
          ? body.error.message
          : typeof body?.message === 'string'
            ? body.message
            : '';
      } catch {
        // ignore parse errors
      }
      const providerError = new Error(
        detail ? `Gemini API request failed: ${detail.slice(0, 300)}` : 'Gemini API request failed'
      );
      providerError.status = response.status;
      throw providerError;
    }

    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts
      ?.filter((part) => typeof part.text === 'string')
      .map((part) => part.text)
      .join('\n')
      .trim() || '';
  } catch (error) {
    if (error instanceof AssistantServiceError) throw error;
    if (controller.signal.aborted) {
      throw new AssistantServiceError(
        504,
        'The assistant took too long to respond. Please try again.',
        'provider_timeout'
      );
    }
    throw mapProviderError(error);
  } finally {
    clearTimeout(timeout);
  }
};

const createAssistantReply = async (messages, userRole) => {
  const provider = getProvider();
  const apiKey = getApiKey(provider);
  const model = provider === 'gemini' ? getGeminiModel() : null;
  const anthropic = provider === 'anthropic' ? getAnthropicClient(apiKey) : null;
  const liveContext = await getLiveDataContext(messages);
  const system = [
    assistantPrompt,
    `Visitor role: ${userRole || 'guest'}. Use this only to tailor site guidance; do not infer personal details.`,
    liveContext,
  ].filter(Boolean).join('\n\n');

  try {
    let reply;
    if (provider === 'gemini') {
      reply = await createGeminiReply(apiKey, model, system, messages);
    } else {
      const response = await anthropic.messages.create({
        model: process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
        max_tokens: 400,
        system,
        messages,
      });
      reply = response.content
        .filter((block) => block.type === 'text')
        .map((block) => block.text)
        .join('\n')
        .trim();
    }

    if (!reply) {
      throw new AssistantServiceError(
        502,
        'I could not complete that reply. Please try again.',
        'empty_provider_response'
      );
    }

    return reply.length > MAX_REPLY_LENGTH
      ? `${reply.slice(0, MAX_REPLY_LENGTH - 1).trimEnd()}…`
      : reply;
  } catch (error) {
    if (error instanceof AssistantServiceError) throw error;
    throw mapProviderError(error);
  }
};

export { AiChatError, AssistantServiceError, createAiChatReply, createAssistantReply };
