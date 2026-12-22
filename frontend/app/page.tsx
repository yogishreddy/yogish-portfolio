import { certifications, email, github } from "../data/profile";
import { domains } from "../data/experience";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import Stack from "./stack";
import PortfolioChat from "./portfolio-chat";

const resume = "/Yogish-Reddy-Dwarampudi.pdf";
const nav = [
  "Projects",
  "Hackathons",
  "Experience",
  "Skills",
  "Education",
  "Contact",
];
const metrics = [
  ["300+", "Jenkins controllers"],
  ["~3,000", "Daily builds"],
  ["9", "Lines of business"],
  [String(certifications.length), "Credentials"],
];
function Heading({ index, children }: { index: number; children: string }) {
  return (
    <h2>
      <span>0{index} /</span>
      {children}
    </h2>
  );
}
export default function Home() {
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="logo" href="#home">
            <b aria-hidden="true">&gt;_</b> Yogish Reddy
          </a>
          <nav>
            {nav.map((n) => (
              <a key={n} href={"#" + n.toLowerCase()}>
                {n}
              </a>
            ))}
          </nav>
          <PortfolioChat />
        </div>
      </header>
      <main className="wrap" id="home">
        <section className="hero">
          <div>
            <div className="location">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              Bengaluru, Karnataka, India
            </div>
            <h1>
              Yogish Reddy
              <br />
              Dwarampudi
            </h1>
            <p className="role">AI Engineer · Applied AI &amp; Cloud</p>
            <p className="tag">
              I build AI applications for payment recovery and search, and contribute to voice coordination tools.
              At Accenture, I automate CI/CD operations with Python and support
              Jenkins on AWS.
            </p>
            <p className="employer">
              Associate Software Engineer at <strong>Accenture</strong> · 2+
              years
            </p>
            <div className="actions">
              <a className="button primary" href="#projects">
                View Projects
              </a>
              <a className="button" href={resume} download>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5" />
                </svg>
                Applied AI résumé
              </a>
            </div>
            <div className="social">
              <a href="/Yogish-Reddy-platform.pdf" download>DevOps résumé ↓</a>
              <a href="#experience">Experience</a>
              <a href={github}>GitHub</a>
              <a href="https://linkedin.com/in/yogishreddy">LinkedIn</a>
            </div>
          </div>
          <Stack />
        </section>
        <div className="metrics">
          {metrics.map(([v, n], i) => (
            <div key={n}>
              <small>{i === 3 ? "Personal" : "Team scope"}</small>
              <strong>{v}</strong>
              {n}
            </div>
          ))}
        </div>
        <section id="projects">
          <Heading index={1}>Featured projects</Heading>
          <div className="grid showcase">
            {projects.slice(0, 3).map((project) => (
              <Project key={project.id} project={project} featured />
            ))}
          </div>
          <h3 className="more-title">More engineering work</h3>
          <div className="other-work">
            {projects.slice(3).map((project) => (
              <Project key={project.id} project={project} />
            ))}
          </div>
          <aside id="hackathons">
            <h3>Hackathons &amp; challenges</h3>
            <p><strong>Paytm Build for India AI · Bengaluru finalist · December 2026</strong></p>
            <p>Our team, Paisa Vasool, built <a href="#khata">Paytm Khata</a> for multilingual shops.
              Try the <a href="https://paytm-khata.onrender.com/user">customer directory</a>.</p>
            <p><strong>Build for Bharat · GeeksforGeeks × OpenAI · Round 2</strong></p>
            <p><a href={github + "/santha-grocery-assistant"}>Santha</a> compares grocery baskets from Telugu voice requests.</p>
          </aside>
          <details>
            <summary>Experimental &amp; earlier projects</summary>
            <p>
              <strong>
                GraphicCore AI — Anime and Graphic Content Discovery App ·
                Concept
              </strong>
              <br />
              Proposed stack includes React, Python, PostgreSQL, pgvector,
              AniList API and AWS.
            </p>
            <p>
              Earlier work includes an AWS
              Serverless Data Pipeline (S3, Lambda, Glue, Athena), a final-year
              project on wireless sensor network routing using Grey Wolf
              Optimization and a college student portal.
            </p>
          </details>
        </section>
        {/* Keep previously shared #roles links pointing to the work history. */}
        <div id="roles" aria-hidden="true" />
        <section id="experience">
          <Heading index={2}>Enterprise experience</Heading>
          <article>
            <div className="line">
              <h3>Associate Software Engineer · Accenture</h3>
              <small>Sep 2024 – Present</small>
            </div>
            <p>
              Bengaluru, India · I started in AWS Data Engineering and moved
              into CloudBees CI and Jenkins platform engineering.
            </p>
          </article>
          <div className="grid">
            {domains.map(([title, text]) => (
              <div key={title}>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <aside>
            Across the wider migration, teams worked with approximately 550
            repositories and 2,050 jobs. The team also audited 39
            vendor-unsupported Jenkins plugins for dependencies and
            replacements.
          </aside>
        </section>
        <section id="skills">
          <Heading index={3}>Technical skills</Heading>
          {skills.map(([name, ...items]) => (
            <div className="row" key={name}>
              <h4>{name}</h4>
              <div>
                {items.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>
          ))}
        </section>
        <section id="education">
          <Heading index={4}>Credentials &amp; education</Heading>
          {certifications.map(([name, date]) => (
            <div className="line credential" key={name}>
              {name}
              <small>{date}</small>
            </div>
          ))}
          <article>
            <h3>B.Tech in Computer Science and Engineering</h3>
            <p>
              N.B.K.R. Institute of Science and Technology · 2020–2024 · CGPA
              8.0 / 10
            </p>
          </article>
        </section>
        <section id="labs">
          <Heading index={5}>Hands-on labs &amp; learning</Heading>
          <div className="grid">
            <div>
              <h4>Completed Docker labs</h4>
              <p>
                I containerized a Python HTTP server with /, /health and /about
                routes. I wrote Dockerfiles using FROM, WORKDIR, COPY and CMD,
                built and tagged images, mapped ports, ran detached containers,
                inspected logs and rebuilt after code changes.
              </p>
            </div>
            <div>
              <h4>Active roadmap</h4>
              <p>
                I’m practicing Kubernetes deployments, Terraform, Jenkins
                pipelines, EC2, EKS, SSM, Linux administration, Docker
                networking and storage, SonarQube and AI-assisted incident
                investigation.
              </p>
            </div>
          </div>
        </section>
        <section id="contact">
          <Heading index={6}>Contact me</Heading>
          <p>
            I’m looking for Applied AI, Agentic AI and AI infrastructure or MLOps roles in Bengaluru.
          </p>
          <div className="actions">
            <a href={"mailto:" + email}>{email}</a>
            <a href="tel:+919391149229">+91 9391149229</a>
            <a href={github}>GitHub</a>
            <a href="https://linkedin.com/in/yogishreddy">LinkedIn</a>
          </div>
        </section>
      </main>
    </>
  );
}

type ProjectData = (typeof projects)[number];

function Project({ project, featured = false }: { project: ProjectData; featured?: boolean }) {
  const { id, title, summary, design, status, stack, demo, repo } = project;
  const [name, subject] = title.split(" · ");
  return (
    <article id={id}>
      <div>
        <small className={status.startsWith("In") ? "amber" : ""}>{status}</small>
        <h3>{name}</h3>
        {subject && <strong>{subject}</strong>}
        <p>{summary}</p>
        <details>
          <summary>How it works</summary>
          <p>{design}</p>
          <div className="tech">{stack}</div>
        </details>
      </div>
      {featured && "proof" in project && <div className="proof">{project.proof}</div>}
      <div className="actions">
        {demo && (
          <a className="demo-link" href={demo}>
            {demo === "#assistant" ? "Ask the agent" : id === "redline" ? "Run simulation" : "Try demo"}
          </a>
        )}
        {repo && <a href={repo} aria-label={`GitHub for ${name}`}>GitHub</a>}
      </div>
    </article>
  );
}
