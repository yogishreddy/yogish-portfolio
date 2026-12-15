import { Fragment } from "react";
import roles from "../data/roles.json";
import { github, email } from "../data/profile";

export default function RoleGuide() {
  return (
    <section id="roles" aria-labelledby="role-title">
      <h2 id="role-title">Experience by role</h2>
      <fieldset className="guide">
        <legend className="sr-only">Choose a target role</legend>
        {roles.map((role, i) => (
          <Fragment key={role.slug}>
            <label>
              <input
                type="radio"
                name="role"
                value={role.slug}
                defaultChecked={i === 0}
              />
              {role.label}
            </label>

            <article key={role.slug} data-role={role.slug}>
              <div>
                <h3>{role.title}</h3>
                <p>{role.summary}</p>
                <p>{role.evidence}</p>
                <a
                  className="proof"
                  href={
                    role.link === "santha"
                      ? github + "/santha-grocery-assistant"
                      : "#" + role.link
                  }
                >
                  {role.cta} ↗
                </a>
              </div>
              <div className="role-actions">
                <a
                  className="button primary"
                  href={"/Yogish-Reddy-" + role.slug + ".pdf"}
                  download
                  aria-label={"Download résumé for " + role.title}
                >
                  Download role résumé ↓
                </a>
                <a
                  className="button"
                  href={
                    "mailto:" +
                    email +
                    "?subject=" +
                    encodeURIComponent(role.title + " opportunity")
                  }
                >
                  Discuss this role ↗
                </a>
              </div>
            </article>
          </Fragment>
        ))}
      </fieldset>
    </section>
  );
}
