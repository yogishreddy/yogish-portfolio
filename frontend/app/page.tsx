import PortfolioChat from "./portfolio-chat";

const experience = [
  ["Pipeline reliability", "Troubleshoot failed builds, agent connectivity and workspace issues across managed Jenkins controllers and Windows, Linux and EKS build agents."],
  ["Python automation", "Write scripts to search Jenkins controller logs for specific patterns and automate vulnerability remediation on build agents."],
  ["Platform maintenance", "Support CloudBees CI upgrades, plugin validation, Docker image updates and AWS backup and restore activities."],
];

const credentials = [
  "Google Cloud Professional Data Engineer",
  "Google Cloud Professional Machine Learning Engineer",
  "GitHub Copilot certification",
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="header">
        <nav className="wrap nav" aria-label="Main navigation">
          <a className="brand" href="#main"><span aria-hidden="true">YR</span> Yogish Reddy</a>
          <div className="nav-links">
            <a href="#experience">Experience</a>
            <a href="#projects">Projects</a>
            <a className="nav-chat" href="#ai">Ask my AI</a>
          </div>
        </nav>
      </header>
      <main id="main" className="wrap">
        <section id="about" className="hero" aria-labelledby="intro">
          <div>
            <p className="eyebrow">DevOps &amp; AI Engineering</p>
            <h1 id="intro">Yogish Reddy <span>Dwarampudi</span></h1>
            <p className="intro">I support enterprise CI/CD at Accenture and build AI tools for engineering workflows.</p>
            <p className="location">Bengaluru, India</p>
            <div className="actions">
              <a className="button primary" href="#projects">Explore my projects</a>
              <a className="button secondary" href="#ai">Ask my AI</a>
            </div>
          </div>
          <aside className="scale" aria-label="Scale of the CloudBees CI environment">
            <p className="eyebrow">CloudBees CI environment</p>
            <dl>
              <div><dt>Jenkins controllers</dt><dd>300+</dd></div>
              <div><dt>Builds per day</dt><dd>~3,000</dd></div>
              <div><dt>Lines of business</dt><dd>9</dd></div>
            </dl>
          </aside>
        </section>

        <section className="section" id="experience" aria-labelledby="experience-title">
          <p className="eyebrow">Experience</p>
          <h2 id="experience-title">Production CI/CD at Accenture</h2>
          <p className="section-copy">Associate Software Engineer since September 2024. On the CloudBees CI / Jenkins platform team since May 2025.</p>
          <div className="work-grid">
            {experience.map(([title, description]) => (
              <article key={title}><h3>{title}</h3><p>{description}</p></article>
            ))}
          </div>
        </section>

        <section className="section" id="projects" aria-labelledby="projects-title">
          <p className="eyebrow">Selected projects</p>
          <h2 id="projects-title">From CI/CD to AI applications</h2>
          <div className="projects">
            <article className="project featured">
              <p className="status">Live MVP</p>
              <h3>AI Portfolio Agent</h3>
              <p>The assistant on this site answers questions about my work using a curated knowledge base. It streams replies and retrieves context for follow-up questions.</p>
              <p className="stack">Next.js · FastAPI · Gemini · RAG</p>
              <div className="project-links"><a href="#ai">Try the assistant</a><a href="https://github.com/yogishreddy/yogish-portfolio">Source on GitHub</a></div>
            </article>
            <article className="project">
              <p className="status">Early prototype</p>
              <h3>AI SRE Platform</h3>
              <p>I’ve set up a local Jenkins environment, tested builds and experimented with Docker images and SonarQube. The planned agent will investigate CI/CD failures and gather evidence for operators.</p>
              <p className="stack">Jenkins · Docker · SonarQube</p>
            </article>
            <article className="project">
              <p className="status">Completed team project</p>
              <h3>Wireless sensor routing</h3>
              <p>I contributed to the Python implementation of Grey Wolf Optimization in a simulator that searches for paths through active sensors.</p>
              <p className="stack">Python · Network simulation</p>
            </article>
          </div>
        </section>

        <section className="section credentials" id="skills" aria-labelledby="skills-title">
          <div>
            <p className="eyebrow">Skills</p>
            <h2 id="skills-title">Tools I work with</h2>
            <dl className="tools">
              <div><dt>Platform operations</dt><dd>CloudBees CI, Jenkins, GitHub, Docker, AWS EC2, EKS, ECR and Systems Manager</dd></div>
              <div><dt>Automation</dt><dd>Python, Bash, working knowledge of Terraform and Helm</dd></div>
              <div><dt>AI projects</dt><dd>Gemini, embeddings, RAG, FastAPI and Next.js</dd></div>
            </dl>
          </div>
          <div>
            <p className="eyebrow">Credentials</p>
            <h2>Certifications &amp; education</h2>
            <ul>{credentials.map((credential) => <li key={credential}>{credential}</li>)}</ul>
            <p>B.Tech in Computer Science, NBKR Institute of Science &amp; Technology, 2024.</p>
          </div>
        </section>

        <section className="section ai-section" id="ai" aria-labelledby="ai-title">
          <div>
            <p className="eyebrow">Portfolio assistant</p>
            <h2 id="ai-title">Ask about my work</h2>
            <p className="section-copy">Explore my Accenture experience, project progress, skills or credentials. You can ask follow-up questions in the same chat.</p>
          </div>
          <PortfolioChat />
        </section>
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <div><h2>Get in touch</h2><p>Yogish Reddy Dwarampudi</p></div>
          <div className="actions"><a href="mailto:yogishreddy2002@gmail.com">Email</a><a href="https://github.com/yogishreddy">GitHub</a></div>
        </div>
      </footer>
    </>
  );
}
