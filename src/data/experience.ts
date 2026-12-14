import p2m from "@/assets/experience/p2m.png";
import netcafe from "@/assets/experience/netcafe.png";
import type { StaticImageData } from "next/image";

export interface ExperienceItem {
   id: number;
   title: string;
   company: string;
   duration: string;
   location?: string;
   img: StaticImageData;
   highlights: string[];
   skills: string[];
   current?: boolean;
}

export const experiences: ExperienceItem[] = [
   {
      id: 1,
      title: "Associate Software Engineer",
      company: "Project 2morrow Software Ltd.",
      duration: "Jan 2024 - Present",
      location: "Dhaka, Bangladesh",
      img: p2m,
      highlights: [
         "Architected and delivered enterprise fintech and banking web applications — spanning real-time fraud risk monitoring, loan recovery analytics, and data-intensive reporting platforms — built for clarity under high-density data.",
         "Designed scalable frontend architectures and reusable UI/UX design systems in React, Next.js, and TypeScript, establishing shared component libraries, strict API contracts, and consistent accessibility standards.",
         "Engineered resilient state management, real-time WebSocket data streams, and caching workflows with Redux Toolkit, RTK Query, and TanStack Query to keep high-volume batch operations and live dashboards responsive at scale.",
         "Collaborated with product designers, backend architects, and banking stakeholders on end-to-end system design — translating complex compliance workflows, OCR document pipelines, and role-based access into intuitive interfaces.",
         "Optimized rendering performance, code splitting, and API integration patterns across multi-module enterprise platforms, reducing UI latency and improving long-term maintainability.",
      ],
      skills: [
         "React.js",
         "Next.js",
         "TypeScript",
         "Node.js",
         "System Design",
         "UI/UX Architecture",
         "Redux Toolkit",
         "RTK Query",
         "Tailwind CSS",
         "REST & WebSockets",
         "Fintech Solutions",
      ],
      current: true,
   },
   {
      id: 2,
      title: "Network Engineer",
      company: "Net Cafe Internet",
      duration: "Dec 2022 - Aug 2023",
      location: "Dhaka, Bangladesh",
      img: netcafe,
      highlights: [
         "Monitored and maintained network infrastructure, ensuring 99.9% uptime and uninterrupted connectivity.",
         "Efficiently troubleshot hardware and software issues, reducing system downtime and improving customer satisfaction.",
         "Managed routing, switching, and bandwidth distribution for optimal network performance.",
      ],
      skills: [
         "Network Infrastructure",
         "Network Monitoring",
         "Troubleshooting",
         "Hardware Maintenance",
         "System Support",
      ],
      current: false,
   },
];
