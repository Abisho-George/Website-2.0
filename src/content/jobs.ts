/**
 * Open roles on /careers. Applications are sent through the same delivery as
 * the contact form (Resend to the company inbox, Google Sheet backup), with
 * the applicant's resume attached.
 */
export type Job = {
  slug: string;
  title: string;
  kind: string;
  team: string;
  location: string;
  workplace: string;
  /** One line for the roles list. */
  summary: string;
  facts: { k: string; v: string }[];
  about: string[];
  responsibilities: string[];
  skills: string[];
  whoCanApply: string[];
  requirements: string[];
  whatYouGet: string[];
};

export const jobs: Job[] = [
  {
    slug: "business-development-internship",
    title: "Business Development Internship",
    kind: "Internship",
    team: "Sales & Business Development",
    location: "Bengaluru",
    workplace: "In office",
    summary: "Research, target and open enterprise accounts for a Japanese multinational's India business, using ABM and AI-led outreach.",
    facts: [
      { k: "Location", v: "Bengaluru, in office" },
      { k: "Start date", v: "Immediately" },
      { k: "Duration", v: "3 months" },
      { k: "Stipend", v: "₹30,000 / month" },
      { k: "Openings", v: "2" },
      { k: "Apply by", v: "26 December 2026" },
    ],
    about: [
      "We are hiring for a top Japanese multinational corporation that has been operating in Bangalore for over 25 years. The offer letter will be from them. The person will be working from our office.",
    ],
    responsibilities: [
      "Support enterprise sales and business development initiatives by identifying prospective customers across India.",
      "Conduct in-depth market, account, and competitive research to identify business opportunities and industry trends.",
      "Build Account-Based Marketing (ABM) target lists by researching organizations, key decision-makers, and buying centers.",
      "Develop personalized outreach messages for CXOs and senior business leaders using AI-powered research and social selling techniques.",
      "Utilize AI and sales intelligence tools to identify buying signals, intent data, and high-potential sales opportunities.",
      "Assist in creating value propositions and sales collateral for AI, Cloud, Managed Services, ERP, Digital Transformation, and Enterprise Software solutions.",
      "Support sales pipeline management by maintaining CRM records, tracking opportunities, and preparing business reports.",
      "Collaborate with Business Heads and technical teams to execute strategic demand generation and customer engagement campaigns.",
      "Support consultative selling through customer discovery, solution positioning, and proposal development.",
    ],
    skills: ["Marketing", "Market research", "Sales strategy"],
    whoCanApply: [
      "Available for a full-time (in-office) internship.",
      "Can start the internship between 26 November 2026 and 31 December 2026.",
      "Available for the duration of 3 months.",
      "Have relevant skills and interests.",
      "Women wanting to start or restart their career can also apply.",
    ],
    requirements: [
      "Available for a full-time (in-office) internship.",
      "Available for a minimum duration of 6 months.",
      "Based in Bengaluru.",
      "Strong communication and interpersonal skills.",
      "Keen interest in Enterprise Sales, Technology Consulting, Artificial Intelligence, and Digital Transformation.",
      "Currently pursuing or recently completed an MBA (Marketing/Business Analytics), BE/BTech, or MCA.",
      "Eagerness to learn, collaborate, and work in a fast-paced technology environment.",
    ],
    whatYouGet: [
      "Hands-on experience in modern B2B sales and Account-Based Marketing (ABM).",
      "Exposure to AI-powered sales intelligence, research, and business development tools.",
      "Opportunity to work on live customer engagements involving AI, Managed Services, ERP, Cloud, Enterprise Applications, and Digital Transformation.",
      "Practical experience in consultative selling, solution positioning, and enterprise account management.",
      "Collaboration with experienced professionals across sales, marketing, consulting, and technology teams.",
      "Insights into how global enterprises evaluate and adopt emerging technologies.",
      "Structured mentoring, continuous learning, and career guidance from industry experts.",
      "Opportunity to be considered for full-time roles in Enterprise Sales, Business Development, or Pre-Sales based on performance.",
    ],
  },
];

export const getJob = (slug: string) => jobs.find((j) => j.slug === slug);
