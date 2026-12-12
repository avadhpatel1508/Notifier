import { ArrowUpRight, Layers, Mail, Terminal } from "lucide-react";

export default function PipelineGraphic() {
  return (
    <div className="pipeline" role="img" aria-label="Notifications move from dispatch through the queue to email or console">
      <div className="pipeline-node">
        <span><ArrowUpRight size={19} /></span>
        Dispatch
      </div>
      <div className="pipeline-line" />
      <div className="pipeline-node pipeline-queue">
        <span><Layers size={19} /></span>
        Queue
      </div>
      <div className="pipeline-fork" />
      <div className="pipeline-outputs">
        <div className="pipeline-node"><span><Mail size={17} /></span>Email</div>
        <div className="pipeline-node"><span><Terminal size={17} /></span>Console</div>
      </div>
    </div>
  );
}
