import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import campService from '../services/campService.js';
import requestService from '../services/requestService.js';
import statsService from '../services/statsService.js';
import Badge from '../components/ui/Badge.jsx';
import BloodGroupBadge from '../components/ui/BloodGroupBadge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import { Skeleton } from '../components/ui/Loader.jsx';
import StatCard from '../components/ui/StatCard.jsx';
import formatDate from '../utils/formatDate.js';

const compatibility = [
  ['O−', 'O−, O+, A−, A+, B−, B+, AB−, AB+'],
  ['O+', 'O+, A+, B+, AB+'],
  ['A−', 'A−, A+, AB−, AB+'],
  ['A+', 'A+, AB+'],
  ['B−', 'B−, B+, AB−, AB+'],
  ['B+', 'B+, AB+'],
  ['AB−', 'AB−, AB+'],
  ['AB+', 'AB+'],
];

const faqs = [
  {
    question: 'Who can donate blood?',
    answer:
      'In general, donors should be healthy, weigh at least 50 kg, and be between 18 and 65 years old. A blood bank will confirm your eligibility.',
  },
  {
    question: 'Is donating blood safe?',
    answer:
      'Blood donation is performed by trained staff using sterile, single-use equipment. Tell the staff how you are feeling before donating.',
  },
  {
    question: 'How often can I donate?',
    answer:
      'A common general guideline is to wait at least 90 days between whole-blood donations. Your donation centre may advise differently.',
  },
  {
    question: 'What should I do before donating?',
    answer:
      'Have a nourishing meal, drink water, bring identification, and share your health and travel history honestly with the donation team.',
  },
  {
    question: 'What should I do after donating?',
    answer:
      'Rest briefly, drink fluids, and follow the care instructions provided by the blood bank. Avoid strenuous activity for the period they recommend.',
  },
  {
    question: 'Can I donate if I recently travelled or had a tattoo?',
    answer:
      'Travel, tattoos, piercings, medicines, and recent illness can affect eligibility. Contact your local blood bank for guidance specific to you.',
  },
];

const AnimatedNumber = ({ value }) => {
  const target = Number(value) || 0;
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(target);
      return undefined;
    }

    let frame;
    let startTime;
    const duration = 850;
    const animate = (time) => {
      if (startTime === undefined) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      setCount(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [target]);

  return <>{new Intl.NumberFormat('en-IN').format(count)}</>;
};

const SectionHeading = ({ eyebrow, title, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:text-red-300">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif text-3xl font-semibold text-ink dark:text-white">{title}</h2>
    </div>
    {action}
  </div>
);

const Home = () => {
  const {
    data: stats,
    loading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useFetch(statsService.get, []);
  const {
    data: requestData,
    loading: requestsLoading,
    error: requestsError,
    refetch: refetchRequests,
  } = useFetch(() => requestService.list({ status: 'open', page: 1, limit: 50 }), []);
  const {
    data: campData,
    loading: campsLoading,
    error: campsError,
    refetch: refetchCamps,
  } = useFetch(() => campService.list(), []);

  const urgentRequests = (requestData?.requests || [])
    .filter((request) => ['critical', 'urgent'].includes(request.urgency))
    .slice(0, 3);
  const upcomingCamps = (campData?.camps || []).slice(0, 3);

  return (
    <div className="space-y-20 sm:space-y-24">
      <section className="grid items-center gap-10 py-5 lg:grid-cols-[1.15fr_0.85fr] lg:py-12">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-crimson-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-crimson-700 dark:bg-crimson-700/25 dark:text-red-200">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-crimson-600" />
            A community that cares
          </p>
          <h1 className="mt-6 max-w-3xl font-serif text-5xl font-semibold leading-[1.08] tracking-tight text-ink dark:text-white sm:text-6xl">
            Give blood. Give someone another day.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted dark:text-aubergine-200">
            Find a donor, connect with a local request, or take your first step toward giving.
            Every thoughtful connection matters.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button as={Link} to="/donors" size="lg">
              Find a Donor
            </Button>
            <Button as={Link} to="/register" variant="secondary" size="lg">
              Become a Donor
            </Button>
          </div>
        </div>
        <figure className="relative aspect-[8/5] overflow-hidden rounded-2xl bg-cream shadow-warm dark:bg-aubergine-900">
          <img
            src="/images/hero-donation.svg"
            alt="Illustration of a community coming together to donate blood"
            className="h-full w-full object-cover"
          />
          <figcaption className="absolute inset-x-4 bottom-4 rounded-xl border border-white/60 bg-ivory/90 px-4 py-3 shadow-warm backdrop-blur-sm dark:border-white/10 dark:bg-aubergine-950/85">
            <p className="font-serif text-lg font-semibold text-ink dark:text-white">
              One small act. A lasting difference.
            </p>
            <Link
              to="/eligibility"
              className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-crimson-700 hover:text-crimson-600 dark:text-red-300"
            >
              Check donor eligibility <span aria-hidden="true">→</span>
            </Link>
          </figcaption>
        </figure>
      </section>

      <section aria-label="Community impact">
        <SectionHeading eyebrow="Community impact" title="Every number is a neighbour." />
        {statsLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading community statistics">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-32" />
            ))}
          </div>
        ) : statsError ? (
          <ErrorState error={statsError} onRetry={refetchStats} />
        ) : stats ? (
          <div id="community-stats" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Registered donors" value={<AnimatedNumber value={stats.donors} />} icon="♥" />
            <StatCard label="Open requests" value={<AnimatedNumber value={stats.openRequests} />} icon="+" />
            <StatCard label="Fulfilled requests" value={<AnimatedNumber value={stats.fulfilledRequests} />} icon="✓" />
            <StatCard label="Camps" value={<AnimatedNumber value={stats.camps} />} icon="⌖" />
          </div>
        ) : (
          <EmptyState title="No statistics available" description="Community totals will appear here when available." />
        )}
      </section>

      <section>
        <SectionHeading eyebrow="A simple way to help" title="How BloodLink works" />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['register', 'Register', 'Create a profile and share how you would like to help.'],
            ['match', 'Get matched', 'Find donors, requests, or community camps near you.'],
            ['donate', 'Donate', 'Connect with a blood bank and make a real-world difference.'],
          ].map(([step, title, description]) => (
            <Card key={step} className="overflow-hidden p-0">
              <img
                src={`/images/step-${step}.svg`}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
              <div className="p-6">
                <h3 className="font-serif text-xl font-semibold text-ink dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted dark:text-aubergine-200">{description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="Help needed now"
          title="Urgent requests"
          action={
            <Button as={Link} to="/requests" variant="ghost" size="sm">
              View all requests →
            </Button>
          }
        />
        {requestsLoading ? (
          <div className="grid gap-4 md:grid-cols-3" aria-label="Loading urgent requests">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-52" />
            ))}
          </div>
        ) : requestsError ? (
          <ErrorState error={requestsError} onRetry={refetchRequests} />
        ) : urgentRequests.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {urgentRequests.map((request) => (
              <Card key={request._id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <BloodGroupBadge group={request.bloodGroup} />
                  <Badge variant={request.urgency}>{request.urgency}</Badge>
                </div>
                <h3 className="mt-5 font-semibold text-ink dark:text-white">{request.hospital}</h3>
                <p className="mt-1 text-sm text-muted dark:text-aubergine-200">
                  {request.city} · {request.units} {request.units === 1 ? 'unit' : 'units'}
                </p>
                <Button as={Link} to="/requests" variant="secondary" size="sm" className="mt-5 self-start">
                  Respond
                </Button>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No urgent requests right now"
            description="When a critical or urgent request is posted, it will appear here."
          />
        )}
      </section>

      <section>
        <SectionHeading
          eyebrow="Meet nearby"
          title="Upcoming camps"
          action={
            <Button as={Link} to="/camps" variant="ghost" size="sm">
              Explore camps →
            </Button>
          }
        />
        {campsLoading ? (
          <div className="grid gap-4 md:grid-cols-3" aria-label="Loading upcoming camps">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-40" />
            ))}
          </div>
        ) : campsError ? (
          <ErrorState error={campsError} onRetry={refetchCamps} />
        ) : upcomingCamps.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {upcomingCamps.map((camp) => (
              <Card key={camp._id} className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-crimson-700 dark:text-red-300">
                  {formatDate(camp.date)}
                </p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-ink dark:text-white">
                  {camp.title}
                </h3>
                <p className="mt-2 text-sm text-muted dark:text-aubergine-200">
                  {camp.city} · {camp.timeSlot}
                </p>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="No upcoming camps" description="New local camps will be listed here." />
        )}
      </section>

      <section>
        <SectionHeading eyebrow="A quick guide" title="Blood compatibility" />
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-wide text-muted dark:bg-aubergine-800 dark:text-aubergine-200">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">Donor blood group</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Can donate red cells to</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line dark:divide-aubergine-800">
                {compatibility.map(([group, recipients]) => (
                  <tr key={group}>
                    <th scope="row" className="px-5 py-3.5 font-semibold text-ink dark:text-white">{group}</th>
                    <td className="px-5 py-3.5 text-muted dark:text-aubergine-200">{recipients}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-xs text-muted dark:text-aubergine-200">
            Compatibility is general information. Clinical teams confirm every transfusion match.
          </p>
        </Card>
      </section>

      <section>
        <SectionHeading eyebrow="Good to know" title="Frequently asked questions" />
        <div className="space-y-3">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="surface-card group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink marker:hidden dark:text-white">
                {question}
                <span aria-hidden="true" className="text-crimson-700 transition group-open:rotate-45 dark:text-red-300">+</span>
              </summary>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-muted dark:text-aubergine-200">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="relative isolate overflow-hidden rounded-2xl bg-crimson-700 px-6 py-10 text-white shadow-warm sm:px-10 sm:py-12">
        <img
          src="/images/cta-banner.svg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Be someone’s reason to hope</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Your next step can save a life.</h2>
          </div>
          <Button as={Link} to="/register" variant="secondary" size="lg" className="border-white/30 bg-white text-crimson-700 hover:bg-crimson-50">
            Become a donor
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Home;
