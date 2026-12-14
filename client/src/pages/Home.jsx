import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, Clock3, Heart, HeartPulse, MapPin, ShieldCheck, UsersRound } from 'lucide-react';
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

const compatibility = [
  { group: 'O-', gives: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] },
  { group: 'O+', gives: ['O+', 'A+', 'B+', 'AB+'] },
  { group: 'A-', gives: ['A-', 'A+', 'AB-', 'AB+'] },
  { group: 'A+', gives: ['A+', 'AB+'] },
  { group: 'B-', gives: ['B-', 'B+', 'AB-', 'AB+'] },
  { group: 'B+', gives: ['B+', 'AB+'] },
  { group: 'AB-', gives: ['AB-', 'AB+'] },
  { group: 'AB+', gives: ['AB+'] },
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
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#70521D] dark:text-gold-dark">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif text-h2 font-semibold text-ink dark:text-white">{title}</h2>
    </div>
    {action}
  </div>
);

const relativeNeededBy = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return 'Timing not listed';
  const days = Math.ceil((date.getTime() - Date.now()) / 86_400_000);
  if (days < 0) return 'Past due';
  if (days === 0) return 'Needed today';
  if (days === 1) return 'Needed tomorrow';
  return `Needed in ${days} days`;
};

const campDateParts = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? { day: '—', month: 'TBA', weekday: '' }
    : {
        day: new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(date),
        month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date),
        weekday: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date),
      };
};

const Home = () => {
  const [selectedGroup, setSelectedGroup] = useState('O+');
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

  useEffect(() => {
    [
      ['statistics', statsError],
      ['urgent requests', requestsError],
      ['upcoming camps', campsError],
    ].forEach(([section, error]) => {
      if (error) {
        console.error(`[Home] Failed to load ${section}: ${error.message}`, error.response);
      }
    });
  }, [statsError, requestsError, campsError]);

  const urgentRequests = (requestData?.requests || [])
    .filter((request) => ['critical', 'urgent'].includes(request.urgency))
    .slice(0, 3);
  const upcomingCamps = (campData?.camps || []).slice(0, 3);

  return (
    <div className="section-space">
      <section className="hero-mesh relative isolate grid items-center gap-10 overflow-hidden rounded-card px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:py-14">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#70521D] shadow-warm backdrop-blur dark:border-gold-dark/20 dark:bg-aubergine-900/70 dark:text-gold-dark">
            <HeartPulse aria-hidden="true" className="h-4 w-4 text-crimson-700 dark:text-crimson-200" />
            Care, close to home
          </p>
          <h1 className="text-balance mt-6 max-w-3xl font-serif text-display font-semibold text-ink dark:text-white">
            Give blood. Give someone another day.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted dark:text-aubergine-200">
            Find a donor, connect with a local request, or take your first step toward giving.
            Every thoughtful connection matters.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button as={Link} to="/donors" size="lg" icon={ArrowRight}>
              Find a Donor
            </Button>
            <Button as={Link} to="/register" variant="secondary" size="lg" icon={Heart}>
              Become a Donor
            </Button>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-muted dark:text-aubergine-200">
            <li className="inline-flex items-center gap-1.5"><Check aria-hidden="true" className="h-3.5 w-3.5 text-success" /> Local connections</li>
            <li className="inline-flex items-center gap-1.5"><Check aria-hidden="true" className="h-3.5 w-3.5 text-success" /> For donors and requesters</li>
            <li className="inline-flex items-center gap-1.5"><Check aria-hidden="true" className="h-3.5 w-3.5 text-success" /> Care-team led decisions</li>
          </ul>
        </div>
        <figure className="overflow-hidden rounded-card border border-white/70 bg-ivory shadow-warm-lg dark:border-aubergine-700 dark:bg-aubergine-900">
          <img
            src="/images/hero-donation.svg"
            alt="Illustration of a community coming together to donate blood"
            width="800"
            height="500"
            className="aspect-[8/5] w-full object-cover"
          />
          <figcaption className="border-t border-line/80 px-4 py-3 dark:border-aubergine-700 sm:px-5">
            <p className="font-serif text-lg font-semibold text-ink dark:text-white">
              One small act. A lasting difference.
            </p>
            <Link
              to="/eligibility"
              className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-crimson-800 hover:text-crimson-600 dark:text-crimson-200 dark:hover:text-white"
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
            <StatCard label="Registered donors" value={<AnimatedNumber value={stats.donors} />} icon={<HeartPulse aria-hidden="true" className="h-5 w-5" />} />
            <StatCard label="Open requests" value={<AnimatedNumber value={stats.openRequests} />} icon={<UsersRound aria-hidden="true" className="h-5 w-5" />} />
            <StatCard label="Fulfilled requests" value={<AnimatedNumber value={stats.fulfilledRequests} />} icon={<Check aria-hidden="true" className="h-5 w-5" />} />
            <StatCard label="Camps" value={<AnimatedNumber value={stats.camps} />} icon={<CalendarDays aria-hidden="true" className="h-5 w-5" />} />
          </div>
        ) : (
          <EmptyState title="No statistics available" description="Community totals will appear here when available." />
        )}
      </section>

      <section>
        <SectionHeading eyebrow="A simple way to help" title="How BloodLink works" />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['register', '01', 'Register', 'Create a profile and share how you would like to help.'],
            ['match', '02', 'Get matched', 'Find donors, requests, or community camps near you.'],
            ['donate', '03', 'Donate', 'Connect with a blood bank and make a real-world difference.'],
          ].map(([step, number, title, description]) => (
            <Card key={step} className="overflow-hidden p-0">
              <img
                src={`/images/step-${step}.svg`}
                alt=""
                aria-hidden="true"
                loading="lazy"
                width="600"
                height="400"
                className="aspect-[3/2] w-full object-cover"
              />
              <div className="p-6">
                <p className="text-xs font-semibold tracking-[0.14em] text-gold">{number}</p>
                <h3 className="mt-1 font-serif text-h3 font-semibold text-ink dark:text-white">{title}</h3>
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
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#70521D] dark:text-gold-dark">
                  <Clock3 aria-hidden="true" className="h-3.5 w-3.5" /> {relativeNeededBy(request.neededBy)}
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
              <Card key={camp._id} className="flex gap-4 p-5">
                <div className="flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-2xl bg-gold-light text-[#70521D] dark:bg-[#594629] dark:text-gold-dark">
                  <span className="font-serif text-2xl font-semibold leading-none">{campDateParts(camp.date).day}</span>
                  <span className="mt-1 text-xs font-semibold uppercase">{campDateParts(camp.date).month}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-aubergine-200">{campDateParts(camp.date).weekday}</p>
                  <h3 className="mt-1 font-serif text-h4 font-semibold text-ink dark:text-white">{camp.title}</h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted dark:text-aubergine-200">
                    <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-crimson-700 dark:text-crimson-200" />
                    {camp.city} · {camp.timeSlot}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="No upcoming camps" description="New local camps will be listed here." />
        )}
      </section>

      <section>
        <SectionHeading eyebrow="A quick guide" title="Blood compatibility" />
        <Card className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-ink dark:text-white">Choose a donor group</h3>
              <p className="mt-1 text-sm text-muted dark:text-aubergine-200">See the groups this donor can give to.</p>
            </div>
            <span className="inline-flex items-center gap-2 text-xs text-muted dark:text-aubergine-200"><span className="h-2.5 w-2.5 rounded-full bg-gold" /> Compatible</span>
          </div>
          <div role="group" aria-label="Select donor blood group" className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {compatibility.map(({ group }) => (
              <button
                key={group}
                type="button"
                aria-pressed={selectedGroup === group}
                onClick={() => setSelectedGroup(group)}
                className={`min-h-12 rounded-xl border text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  selectedGroup === group
                    ? 'border-crimson-700 bg-crimson-700 text-white shadow-warm'
                    : 'border-line bg-ivory text-ink hover:border-gold/70 hover:bg-gold-light dark:border-aubergine-700 dark:bg-aubergine-800 dark:text-white dark:hover:bg-[#594629]'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
          {compatibility.filter((item) => item.group === selectedGroup).map(({ gives }) => {
            const receivesFrom = compatibility.filter(({ gives: recipients }) => recipients.includes(selectedGroup)).map(({ group }) => group);
            return (
              <div key={selectedGroup} className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ['Can give to', gives],
                  ['Can receive from', receivesFrom],
                ].map(([label, groups]) => (
                  <div key={label} className="rounded-2xl bg-cream/70 p-4 dark:bg-aubergine-800/80">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-aubergine-200">{label}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {groups.map((group) => <span key={group} className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink shadow-sm dark:bg-aubergine-700 dark:text-white">{group}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
          <p className="mt-5 text-xs leading-5 text-muted dark:text-aubergine-200">
            Compatibility is general information. Clinical teams confirm every transfusion match.
          </p>
        </Card>
      </section>

      <section className="rounded-card border border-gold/25 bg-gradient-to-br from-gold-light/55 via-white to-crimson-50/60 p-6 sm:p-9 dark:from-[#594629]/30 dark:via-aubergine-900 dark:to-crimson-900/15">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#70521D] dark:text-gold-dark">Made for every part of the journey</p>
          <h2 className="mt-2 font-serif text-h2 font-semibold text-ink dark:text-white">Small steps. Meaningful connections.</h2>
          <p className="mt-3 text-sm leading-6 text-muted dark:text-aubergine-200">Whether you are ready to donate, looking for support, or bringing people together at a camp, there is a clear next step here.</p>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            [HeartPulse, 'For donors', 'Share your availability and discover local requests.'],
            [UsersRound, 'For requesters', 'Describe what is needed and hear from your community.'],
            [CalendarDays, 'For communities', 'Find a nearby camp and take part together.'],
          ].map(([Icon, title, description]) => (
            <div key={title} className="rounded-2xl border border-white/70 bg-white/70 p-4 dark:border-aubergine-700 dark:bg-aubergine-900/70">
              <Icon aria-hidden="true" className="h-5 w-5 text-crimson-700 dark:text-crimson-200" />
              <h3 className="mt-3 font-semibold text-ink dark:text-white">{title}</h3>
              <p className="mt-1 text-sm leading-5 text-muted dark:text-aubergine-200">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading eyebrow="Good to know" title="Frequently asked questions" />
        <div className="space-y-3">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="surface-card group px-5 py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink marker:hidden dark:text-white">
                {question}
                <span aria-hidden="true" className="text-crimson-700 transition group-open:rotate-45 dark:text-red-300">+</span>
              </summary>
              <div className="faq-answer"><p className="max-w-3xl text-sm leading-6 text-muted dark:text-aubergine-200">{answer}</p></div>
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
          width="1200"
          height="400"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Be someone’s reason to hope</p>
            <h2 className="mt-2 font-serif text-h2 font-semibold">Your next step can save a life.</h2>
          </div>
          <Button as={Link} to="/register" variant="secondary" size="lg" className="border-white/30 bg-white text-crimson-800 hover:bg-crimson-50">
            Become a donor
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Home;
