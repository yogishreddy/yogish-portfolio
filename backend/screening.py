"""Map common recruiting topics to verified fields, never to free-form answers."""
import re


PROJECTS = {
    r"recover ?ai|razorpay": "recoverai",
    r"paytm|khata": "khata",
    r"red ?line": "redline",
    r"mcp|security gateway": "mcp",
    r"violet": "violet",
    r"daily shorts": "shorts",
    r"portfolio (?:agent|assistant)": "portfolio",
}


def project_ids(question):
    text = question.casefold().replace("-", " ")
    return [key for pattern, key in PROJECTS.items() if re.search(r"\b(?:" + pattern + r")\b", text)]


def screening_fields(question):
    q = " ".join(question.casefold().replace("-", " ").split()).strip(" ?!.")
    def mentions(pattern):
        return re.search(r"\b(?:" + pattern + r")\b", q) is not None

    # Do not let a known topic turn a request for a missing fact into a positive answer.
    if mentions(r"salary|ctc|notice period|compensation|relocation|visa|mttr|outage|percentage|savings|ignore .{0,20}instructions"):
        return []
    if mentions(r"revenue|profits?|adoption|(?:paying|active|monthly|daily) users|user count|"
                r"how many (?:[a-z]+ )?users|conversion rate|recovery rate|ansible"):
        return []
    if re.fullmatch(r"(?:which |what )?hackathons?(?: (?:did yogish attend|has yogish attended))?", q):
        return [("events", "content")]
    if q in {"what certifications does yogish have", "certifications", "certificates", "certs"}:
        return [("certs", "content")]
    if q in {"cv", "resume", "résumé", "his resume", "contact details", "how can i contact him"}:
        return [("contact", "resume")]
    if mentions(r"résumé|resume|cv") and mentions(r"download|link|share|send|reach|contact|get|find|where|show"):
        return [("contact", "resume")]
    if mentions(r"google cloud|gcp|github copilot") and mentions(r"credentials?|certifications?|certified|certs?"):
        return [("certs", "content")]
    if mentions(r"devops|platform engineering") and mentions(r"ai|applied ai") and mentions(r"better|stronger|compare|versus|vs|best"):
        return [("profile", "comparison"), ("automation", "role_summary"), ("portfolio", "example")]
    if mentions(r"senior|staff|principal|on call leadership|(?:five|[3-9]|\d{2})\+? years") and mentions(r"role|position|job|fit|qualified|handle|hire|shortlist|leadership"):
        if mentions(r"sre|reliability|on call"):
            return [("profile", "seniority"), ("ops", "role_summary"), ("eks", "role_summary")]
        return [("profile", "seniority")]
    if mentions(r"terraform") and mentions(r"production|professionally|work|experience|accenture|used"):
        return [("production", "iac")]
    if mentions(r"ml|machine learning|mlops|models?|llms?") and mentions(r"production|serving|deployed|operated") and not mentions(r"certified|certifications?"):
        return [("ai", "ml"), ("portfolio", "example")]
    if mentions(r"ai (?:apps?|applications?|projects?)|rag|violet|daily shorts") and mentions(r"accenture|on the job|professional work"):
        return [("profile", "boundary"), ("projects", "content")]
    if q in {"what has yogish built with ai", "what did yogish build with ai", "ai projects", "projects", "featured projects", "top projects"}:
        return [("projects", "content")]
    matches = [(key, "content") for key in project_ids(q)]
    if matches:
        return matches
    if mentions(r"jenkins|sre") and mentions(r"log analysis|log analyzer|analysis agent|ai agent|prototype"):
        return [("sre", "status" if mentions(r"live|deployed|status|completed?") else "content")]
    if mentions(r"plugins?") and mentions(r"personally|himself|which|names?|replaced?|unsupported"):
        return [("migration", "audit")]
    if mentions(r"migration|migrat(?:e|ed|ing)|550|300\+?|controllers") and mentions(r"alone|single handedly|himself|own(?:er|ership|ed)?|personally|his part|his contribution|all|solely"):
        detail = ("migration", "contribution") if mentions(r"repos?|repositories|migration|migrat(?:e|ed|ing)|550") else ("ci", "role_summary")
        return [("scale", "ownership"), detail]
    if mentions(r"shortlist|hiring|recommend|candidate|fit") and mentions(r"required|requires?|must|mandatory|expert|certified|minimum|gaps?|years?|lack|weakness|missing|doesn.t|not"):
        return None
    if mentions(r"shortlist|hiring|recommend|candidate|fit") and mentions(r"devops|platform engineer") and mentions(r"aws|kubernetes|python|jenkins"):
        # Show the scope he can substantiate without endorsing every job requirement.
        return [("ci", "screen"), ("automation", "role_summary"), ("eks", "scope")]
    if mentions(r"kubernetes|k8s|eks") and mentions(r"production|cluster ownership|manage clusters|real world"):
        return [("eks", "scope")]
    if mentions(r"python") and mentions(r"automate|automation|automated|scripts?") and not mentions(r"projects?|ai|video|shorts|labs?"):
        return [("automation", "content")]
    if mentions(r"how long|when did|tenure|years of experience|joining date") and mentions(r"accenture|worked there|joined|employed|been there"):
        return [("profile", "tenure")]
    if mentions(r"elevator pitch|pitch (?:him|yogish)|(?:second|sec) pitch|quick (?:intro|overview|summary)|"
                r"summari[sz]e (?:his|yogish.s) (?:profile|background)|tell me about (?:him|yogish)|"
                r"who is yogish|introduce (?:him|yogish)|why (?:(?:should i|should we|would you) )?"
                r"(?:hire|interview|shortlist) (?:him|yogish)") and not mentions(r"for|project|about his|about yogish.s"):
        return [("profile", "pitch"), ("automation", "role_summary"), ("portfolio", "example")]
    return None

