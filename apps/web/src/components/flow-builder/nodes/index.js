import ConditionNode from './ConditionNode.jsx';
import HandoverNode from './HandoverNode.jsx';
import MessageNode from './MessageNode.jsx';
import TriggerNode from './TriggerNode.jsx';

// Module-level map so React Flow does not receive a new nodeTypes object on
// every render.
export const FLOW_NODE_COMPONENTS = Object.freeze({
  trigger: TriggerNode,
  message: MessageNode,
  condition: ConditionNode,
  handover: HandoverNode,
});
