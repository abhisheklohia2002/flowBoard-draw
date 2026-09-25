import {
  Box, Boxes, Braces, Circle, Cloud, Container, Database, Diamond,
  FileText, Globe, HardDrive, Layers, Network, RadioTower, Server, Shield,
  Monitor, Smartphone, Square, Triangle, UserRound, Workflow, Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ShapeType =
  | "rectangle" | "rounded" | "circle" | "diamond" | "triangle" | "process" | "document"
  | "user" | "browser" | "mobile" | "api" | "service" | "worker" | "scheduler"
  | "database" | "cache" | "object_storage" | "data_warehouse"
  | "queue" | "kafka" | "rabbitmq" | "event_stream" | "pubsub"
  | "server" | "load_balancer" | "api_gateway" | "reverse_proxy" | "cdn" | "firewall" | "dns" | "container" | "cluster"
  | "cloud" | "compute" | "function" | "storage_bucket";

export type ShapeCategory = "Basic" | "Application" | "Data" | "Messaging" | "Infrastructure" | "Cloud";

export interface ShapeDefinition {
  type: ShapeType;
  label: string;
  category: ShapeCategory;
  icon: LucideIcon;
  defaultColor: string;
  borderColor: string;
  textColor: string;
}

const slate = { defaultColor: "#151E2B", borderColor: "#475569", textColor: "#F8FAFC" };
const indigo = { defaultColor: "#1E1B4B", borderColor: "#818CF8", textColor: "#EEF2FF" };
const emerald = { defaultColor: "#12352F", borderColor: "#34D399", textColor: "#ECFDF5" };
const violet = { defaultColor: "#2E1A52", borderColor: "#A78BFA", textColor: "#F5F3FF" };
const amber = { defaultColor: "#422006", borderColor: "#FBBF24", textColor: "#FFFBEB" };

export const SHAPES: ShapeDefinition[] = [
  { type: "rectangle", label: "Rectangle", category: "Basic", icon: Square, ...slate },
  { type: "rounded", label: "Rounded", category: "Basic", icon: Box, ...slate },
  { type: "circle", label: "Circle", category: "Basic", icon: Circle, ...indigo },
  { type: "diamond", label: "Decision", category: "Basic", icon: Diamond, ...amber },
  { type: "triangle", label: "Triangle", category: "Basic", icon: Triangle, ...slate },
  { type: "process", label: "Process", category: "Basic", icon: Workflow, ...indigo },
  { type: "document", label: "Document", category: "Basic", icon: FileText, ...slate },
  { type: "user", label: "User", category: "Application", icon: UserRound, ...indigo },
  { type: "browser", label: "Browser", category: "Application", icon: Monitor, ...indigo },
  { type: "mobile", label: "Mobile", category: "Application", icon: Smartphone, ...indigo },
  { type: "api", label: "API", category: "Application", icon: Braces, ...indigo },
  { type: "service", label: "Service", category: "Application", icon: Boxes, ...emerald },
  { type: "worker", label: "Worker", category: "Application", icon: Workflow, ...emerald },
  { type: "scheduler", label: "Scheduler", category: "Application", icon: Zap, ...amber },
  { type: "database", label: "Database", category: "Data", icon: Database, ...emerald },
  { type: "cache", label: "Cache", category: "Data", icon: HardDrive, ...amber },
  { type: "object_storage", label: "Storage", category: "Data", icon: Boxes, ...indigo },
  { type: "data_warehouse", label: "Warehouse", category: "Data", icon: Database, ...violet },
  { type: "queue", label: "Queue", category: "Messaging", icon: Layers, ...violet },
  { type: "kafka", label: "Kafka", category: "Messaging", icon: RadioTower, ...violet },
  { type: "rabbitmq", label: "RabbitMQ", category: "Messaging", icon: Network, ...amber },
  { type: "event_stream", label: "Event stream", category: "Messaging", icon: RadioTower, ...violet },
  { type: "pubsub", label: "Pub/Sub", category: "Messaging", icon: Network, ...violet },
  { type: "server", label: "Server", category: "Infrastructure", icon: Server, ...slate },
  { type: "load_balancer", label: "Load balancer", category: "Infrastructure", icon: Network, ...indigo },
  { type: "api_gateway", label: "Gateway", category: "Infrastructure", icon: Globe, ...indigo },
  { type: "reverse_proxy", label: "Proxy", category: "Infrastructure", icon: Network, ...slate },
  { type: "cdn", label: "CDN", category: "Infrastructure", icon: Globe, ...indigo },
  { type: "firewall", label: "Firewall", category: "Infrastructure", icon: Shield, ...amber },
  { type: "dns", label: "DNS", category: "Infrastructure", icon: Network, ...slate },
  { type: "container", label: "Container", category: "Infrastructure", icon: Container, ...indigo },
  { type: "cluster", label: "Cluster", category: "Infrastructure", icon: Boxes, ...slate },
  { type: "cloud", label: "Cloud", category: "Cloud", icon: Cloud, ...indigo },
  { type: "compute", label: "Compute", category: "Cloud", icon: Server, ...indigo },
  { type: "function", label: "Function", category: "Cloud", icon: Zap, ...violet },
  { type: "storage_bucket", label: "Bucket", category: "Cloud", icon: HardDrive, ...indigo },
];
