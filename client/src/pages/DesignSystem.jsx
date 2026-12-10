import { useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import BloodGroupBadge from '../components/ui/BloodGroupBadge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Input from '../components/ui/Input.jsx';
import { Loader, Skeleton } from '../components/ui/Loader.jsx';
import Modal from '../components/ui/Modal.jsx';
import Select from '../components/ui/Select.jsx';
import StatCard from '../components/ui/StatCard.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import PlaceholderPage from './PlaceholderPage.jsx';

const DesignSystem = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  return (
    <div>
      <PlaceholderPage
        eyebrow="Component library"
        title="Design system"
        description="A quick review of BloodLink’s reusable interface components."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="font-serif text-xl font-semibold text-ink dark:text-white">Buttons & badges</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button loading>Loading</Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge variant="normal">Normal</Badge>
            <Badge variant="urgent">Urgent</Badge>
            <Badge variant="critical">Critical</Badge>
            <Badge variant="open">Open</Badge>
            <Badge variant="fulfilled">Fulfilled</Badge>
            <Badge variant="completed">Completed</Badge>
            <BloodGroupBadge group="O+" />
            <BloodGroupBadge group="A-" />
          </div>
        </Card>

        <Card>
          <h2 className="font-serif text-xl font-semibold text-ink dark:text-white">Form controls</h2>
          <div className="mt-4 grid gap-4">
            <Input label="Email address" placeholder="you@example.com" type="email" />
            <Input label="Invalid field" error="Please check this value." />
            <Select label="Blood group" defaultValue="O+">
              <option value="O+">O+</option>
              <option value="A-">A-</option>
            </Select>
            <Textarea label="Message" rows={3} placeholder="Write a short note..." />
          </div>
        </Card>

        <Card>
          <h2 className="font-serif text-xl font-semibold text-ink dark:text-white">Feedback & states</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Loader label="Loading preview" />
            <Skeleton className="h-10 w-32" />
            <Button onClick={() => toast({ message: 'Your preferences were saved.', type: 'success' })}>
              Show toast
            </Button>
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Open modal
            </Button>
          </div>
          <div className="mt-5">
            <StatCard label="Community donors" value="1,240" detail="People ready to help" icon="♥" />
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-serif text-xl font-semibold text-ink dark:text-white">Empty state</h2>
          <EmptyState title="No requests yet" description="New community requests will appear here." />
        </Card>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="A thoughtful connection">
        <p className="text-sm leading-6 text-muted dark:text-aubergine-200">
          This is a reusable, accessible dialog for future BloodLink flows.
        </p>
        <Button className="mt-5" onClick={() => setModalOpen(false)}>
          Close
        </Button>
      </Modal>
    </div>
  );
};

export default DesignSystem;
