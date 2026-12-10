import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Input from '../components/ui/Input.jsx';
import checkEligibility from '../utils/eligibility.js';
import formatDate from '../utils/formatDate.js';

const steps = ['Your age', 'Your weight', 'Donation history', 'Health check'];
const initialAnswers = {
  feelingWell: null,
  recentTattoo: null,
  recentTravel: null,
  antibiotics: null,
};

const Eligibility = () => {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [dob, setDob] = useState('');
  const [weight, setWeight] = useState('');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [healthAnswers, setHealthAnswers] = useState(initialAnswers);
  const [fieldError, setFieldError] = useState('');
  const [result, setResult] = useState(null);

  const validateStep = () => {
    setFieldError('');

    if (step === 0) {
      if (!dob) {
        setFieldError('Please enter your date of birth.');
        return false;
      }
      if (new Date(`${dob}T00:00:00`) > new Date()) {
        setFieldError('Your date of birth cannot be in the future.');
        return false;
      }
    }

    if (step === 1 && (weight === '' || !Number.isFinite(Number(weight)) || Number(weight) <= 0)) {
      setFieldError('Please enter a valid weight in kilograms.');
      return false;
    }

    if (step === 2 && lastDonationDate && new Date(`${lastDonationDate}T00:00:00`) > new Date()) {
      setFieldError('Your last donation date cannot be in the future.');
      return false;
    }

    if (step === 3 && Object.values(healthAnswers).some((answer) => answer === null)) {
      setFieldError('Please answer each health question to continue.');
      return false;
    }

    return true;
  };

  const continueQuiz = () => {
    if (!validateStep()) return;

    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    setResult(checkEligibility({ dob, weight, lastDonationDate, healthAnswers }));
  };

  const resetQuiz = () => {
    setStarted(false);
    setStep(0);
    setDob('');
    setWeight('');
    setLastDonationDate('');
    setHealthAnswers(initialAnswers);
    setFieldError('');
    setResult(null);
  };

  const questions = [
    ['feelingWell', 'Are you feeling well today?', 'If you are unwell, wait until you have recovered.'],
    ['recentTattoo', 'Have you had a tattoo or piercing recently?', 'Waiting periods vary by blood bank.'],
    ['recentTravel', 'Have you travelled to a restricted region recently?', 'Travel guidance depends on the destination.'],
    ['antibiotics', 'Are you currently taking antibiotics?', 'Tell the donation team about any medicines.'],
  ];

  if (result) {
    return (
      <section className="mx-auto max-w-2xl py-5 sm:py-12">
        <Card className="p-6 sm:p-9">
          <div
            aria-hidden="true"
            className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl ${result.eligible ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}
          >
            {result.eligible ? '✓' : 'i'}
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
            Your result
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink dark:text-white">
            {result.eligible ? 'You may be eligible to donate' : 'You may not be eligible right now'}
          </h1>
          {result.reasons.length > 0 && (
            <ul className="mt-5 space-y-3">
              {result.reasons.map((reason) => (
                <li key={reason} className="flex gap-2 text-sm leading-6 text-muted dark:text-aubergine-200">
                  <span aria-hidden="true" className="text-crimson-700 dark:text-red-300">•</span>
                  {reason}
                </li>
              ))}
            </ul>
          )}
          {result.nextEligibleDate && (
            <p className="mt-5 rounded-xl bg-cream px-4 py-3 text-sm text-ink dark:bg-aubergine-800 dark:text-aubergine-50">
              Based on your answers, the earliest date may be{' '}
              <span className="font-semibold">{formatDate(result.nextEligibleDate)}</span>.
            </p>
          )}
          {!result.eligible && !result.nextEligibleDate && (
            <p className="mt-5 text-sm text-muted dark:text-aubergine-200">
              A local blood bank can help you understand when it may be appropriate to donate.
            </p>
          )}
          <p className="mt-6 border-t border-line pt-4 text-xs leading-5 text-muted dark:border-aubergine-700 dark:text-aubergine-200">
            General guidance only. The blood bank makes the final decision.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {result.eligible && (
              <Button as={Link} to="/register">
                Register as a donor
              </Button>
            )}
            <Button variant="secondary" onClick={resetQuiz}>
              Check again
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (!started) {
    return (
      <section className="mx-auto grid max-w-5xl items-center gap-7 py-5 sm:py-12 md:grid-cols-2">
        <img
          src="/images/hero-hands.svg"
          alt="Illustration of caring hands supporting a heart"
          className="order-2 w-full rounded-2xl shadow-warm md:order-1"
        />
        <div className="order-1 md:order-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
            Before you donate
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ink dark:text-white">
            Eligibility checker
          </h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-muted dark:text-aubergine-200">
            A few quick questions can help you understand general donation guidance.
          </p>
          <EmptyState
            title="Ready to check?"
            description="This short quiz takes about a minute. Your answers stay in this browser and are not submitted."
            action={<Button onClick={() => setStarted(true)}>Start the check</Button>}
          />
          <p className="mt-5 text-center text-xs text-muted dark:text-aubergine-200">
            General guidance only. The blood bank makes the final decision.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl py-5 sm:py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
        Eligibility checker
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-ink dark:text-white">
        {steps[step]}
      </h1>
      <div className="mt-6 flex gap-2" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((label, index) => (
          <div
            key={label}
            className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-crimson-700' : 'bg-cream dark:bg-aubergine-800'}`}
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-muted dark:text-aubergine-200">
        Step {step + 1} of {steps.length}
      </p>

      <Card className="mt-6 p-6 sm:p-8">
        {fieldError && (
          <p role="alert" className="mb-5 rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200">
            {fieldError}
          </p>
        )}

        {step === 0 && (
          <div className="space-y-4">
            <p className="text-sm text-muted dark:text-aubergine-200">
              Donors are generally between 18 and 65 years old.
            </p>
            <Input
              label="Date of birth"
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              value={dob}
              onChange={(event) => setDob(event.target.value)}
              required
            />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-muted dark:text-aubergine-200">
              A general minimum weight guideline is 50 kg.
            </p>
            <Input
              label="Weight (kg)"
              type="number"
              min="1"
              step="0.1"
              inputMode="decimal"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              required
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted dark:text-aubergine-200">
              Leave this blank if you have not donated before.
            </p>
            <Input
              label="Date of your last donation (optional)"
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              value={lastDonationDate}
              onChange={(event) => setLastDonationDate(event.target.value)}
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            {questions.map(([key, question, hint]) => (
              <fieldset key={key} className="rounded-xl border border-line p-4 dark:border-aubergine-700">
                <legend className="px-1 text-sm font-medium text-ink dark:text-white">{question}</legend>
                <p className="mt-1 text-xs text-muted dark:text-aubergine-200">{hint}</p>
                <div className="mt-3 flex gap-4">
                  {[
                    ['yes', true],
                    ['no', false],
                  ].map(([label, answer]) => (
                    <label key={label} className="inline-flex items-center gap-2 text-sm text-ink dark:text-aubergine-50">
                      <input
                        type="radio"
                        name={key}
                        value={label}
                        checked={healthAnswers[key] === answer}
                        onChange={() =>
                          setHealthAnswers((current) => ({ ...current, [key]: answer }))
                        }
                        className="h-4 w-4 border-line text-crimson-700 focus:ring-crimson-600"
                      />
                      {label[0].toUpperCase() + label.slice(1)}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        )}

        <div className="mt-7 flex justify-between gap-3">
          <Button
            variant="ghost"
            disabled={step === 0}
            onClick={() => {
              setFieldError('');
              setStep((current) => Math.max(current - 1, 0));
            }}
          >
            Back
          </Button>
          <Button onClick={continueQuiz}>
            {step === steps.length - 1 ? 'See my result' : 'Continue'}
          </Button>
        </div>
      </Card>
      <p className="mt-5 text-center text-xs leading-5 text-muted dark:text-aubergine-200">
        General guidance only. The blood bank makes the final decision.
      </p>
    </section>
  );
};

export default Eligibility;
