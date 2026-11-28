import PortfolioChat from "./portfolio-chat";

const experience = [
  ["Pipeline reliability", "Investigate failed builds across Windows and Linux agents. For ephemeral EKS agents, use Datadog to examine pod memory issues and troubleshoot connectivity."],
  ["Python automation", "Write scripts to search Jenkins controller logs for specific patterns and automate vulnerability remediation on build agents."],
  ["Plugin lifecycle", "Reviewed unsupported Jenkins plugins. Checked which were in use, traced dependencies, assessed alternatives and documented proposed changes for application teams."],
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
          <h2 id="projects-title">Projects in DevOps &amp; AI</h2>
          <div className="projects">
            <article className="project featured">
              <p className="status">Completed desktop application</p>
              <h3>Violet Companion</h3>
              <p>I built a desktop companion that accepts speech or text. Groq Whisper transcribes the speaker, Gemini handles conversation, and Kokoro-82M synthesizes the reply locally. The React interface renders a VRM avatar inside a native Tauri app.</p>
              <p className="stack">Rust · Tauri v2 · React · TypeScript · Three-VRM · Gemini Live</p>
            </article>
            <article className="project">
              <p className="status">Live MVP</p>
              <h3>AI Portfolio Agent</h3>
              <p>I built this assistant with Next.js and FastAPI. For open-ended questions, it uses Gemini embeddings to find relevant profile documents, streams the answer and shows which sources it consulted.</p>
              <p className="stack">Next.js · FastAPI · Gemini · RAG</p>
              <div className="project-links"><a href="#ai">Try the assistant</a><a href="https://github.com/yogishreddy/yogish-portfolio">Source on GitHub</a></div>
            </article>
            <article className="project">
              <p className="status">Core pipeline implemented</p>
              <h3>Daily Shorts Automation</h3>
              <p>I built a Python pipeline that turns a script into a narrated vertical video. Edge-TTS generates the narration, FFmpeg combines audio and visuals, and frame checks flag black or frozen sequences before publication.</p>
              <p className="stack">Python · FFmpeg · Edge-TTS · GitHub Actions · YouTube Data API v3</p>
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
          <div className="actions"><a href="mailto:yogishreddy2002@gmail.com">Email</a><a href="https://www.linkedin.com/in/yogishreddy">LinkedIn</a><a href="https://github.com/yogishreddy">GitHub</a></div>
        </div>
      </footer>
    </>
  );
}
