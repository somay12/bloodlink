const baseUrl = process.env.AI_API_URL || 'http://localhost:5001/api/ai/chat';
const questions = [
  'What should I expect before and after donating blood?',
  'What are the general blood donation eligibility guidelines?',
  'Can you explain blood group compatibility in simple terms?',
  'How do I post a blood request on BloodLink?',
  'Are there upcoming blood donation camps in Jaipur?',
];

for (const question of questions) {
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content: question }],
    }),
  });
  const result = await response.json();

  console.log(`Q: ${question}`);
  console.log(`A: ${result?.data?.reply || result?.message || 'No reply returned.'}\n`);
}
