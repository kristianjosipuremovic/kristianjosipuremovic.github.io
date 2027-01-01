---
title: "Daily Cyber News #1 | 01/01/2027"
date: 2027-01-01
description: "Notes I take on the cyber, AI, and risk news my AI agent aggregates for me every morning."
---

**New IOS exploit kit "d0wnp0ur" targets iPhones to steal session cookies**[^1][^2]

On 28 Decembers, one of ReportUI's crawlers encountered a compromised website while posing as an iPhone.

*ReportURI is a browser-native client-side security platform that collects telemetry from visitors' browsers to monitor and enforce what scripts and resources are allowed to run on a website. The platform acts as a centralized reporting endpoint and analytics dashboard for modern web security standards.*

The chain of discovery was as follows:

1. Crawl: A crawler is a bot that visits websites automatically. Report URI's cralers check millions of sites for malicious scripts.
2. Disguise: This one claimed to be an iPhone on iOS27. The kit picks its attack based on iOS version, so a bot that looked like a desktop PC would maybe have seen nothing wrong.
3. Bite (Dec 28, 11:17): A compromised site loaded a script from a domain nobody had flagged before. The site itself was legitimate but hacked, and the script came from the attackers' server.
4. Identify: The script checked the iOS version, then attacked Safari. Its code matched an exploit published on GitHub about 14 hours earlier, tying it to **CVE-2026-132519** (the flaw Apple patched on Dec 14)
5. Watch: Report URI kept redownloading the script, every two minutes, from home-style IP addresses around the world. Over 55 hours they logged at least 449 changes, including cookie-upload code added the same day.
6. Confirm: Mobile security firm iVerify took the kit apart and tested it on virtual iPhones and a real one. It was unreliable, working in only 3/21 tries in one test.
7. Report: iVerify alerted apple, the domain registrar, and Cloudflare within the day.

I especially thought this article was interesting because it was an iOS exploit, which I don't see much of day-to-day. Also, it was cool to learn about ReportURI, and how they have millions of crawlers acting as bait for undiscovered exploits.

<br />

**Bringing real-time security oversight to AI agents**[^3]

Google DeepMind published a technical paper on security oversight for Agentic AI. Their website, linked in the footnotes, detailed a nice summary of the paper. 

*Securing agent actions by combigning AI reasoning, classic security rules, and Google security ecosystem tools*

Autonomous AI agents aren't entirely like traditional chatbots. They take real actions (running commands, reading external content, accessing files). This creates an entirely new attack surface, since adversaries can now hide malicious instructions inside ordinary content an agent encounters, such as a web page, document, or code repo. These have the potential to trick agents into misusing their own permissions to exfiltrate vulnerable data or run unauthorized code. **Defending AI agents calls for a hybrid approach, pairing rule-based code and security tools with selective AI reasoning.** 

Google DeepMind has their own "security oversight agent" whcih governs what an autonomous agent does before it acts, which invovles inspecting real actions across multi-step workflows. This security oversight agent already protects developer actions at Google. 

Results of this deployment

* 4x fewer attacks than a purely AI-based monitor
* Nearly 3x fewer attacks in third-party testing
* Increased resilience to automated red-teaming attacks
* Low interruption in live workflows

Some Features:

* Invokes AI selectively, for targeted tasks when needed and makes the majority of decisions in code
* Calls out to constantly updated Google tools like Open Source Insights to help block known malicious code before it runs. 
* Tracks where file and data comes from within a session to help catch multi-step attacks
* Helps guard against everyday mistakes like accidentally deleting project files or running a hard-to-reverse command

Workflow:

![](blob:http://localhost:4400/244c1858-6791-408b-8ddb-3958799af5e9)

<br />

This paper was especially interesting to read because of its relevance. Also because I have been thinking about how to implement a security solution if I were to implement agents in my home lab. 

I brainstormed about how I could do so, and this is one of my ideas, a sort of MCP gatekeeper:

1. Agent: my Wazuh triage assistant asks to use a tool
2. Proxy: a small Python program intercepts every request
3. Rules: it allows read-only queries, denies dangerous commands, and unkown addresses, and asks me about the rest
4. Taint tracking: once the agent reads untrusted log text, its later actions face stricter rules
5. Local Qwen judge: it reviews only unclear cases, and can raise suspicion but never overrules a deny
6. Wazuh: every verdict is logged as an alert, so my SOC watches its own AI

<br />

**AI-Powered Autonomous Pentesting in 2027: Why Proof of Exploit Beats Vulnerability Count**[^4]

Frontier AI have completely changed how vulnerabilities are discovered, and autonomous pentesting has become the new focus for enterprise security strategies. 

<br />

*What is AI-powered Penetration Testing?* 

Pentesting which uses AI agents to autonomously carry out tests and tasks, including reconnaissance, validation, and remediation. These solutions can detect tactics and techniques, like privilege escalation, and chain weaknesses into attack paths. 

<br />

*Why Vulnerability Discovery is No Longer the Problem..*

Vulnerability discovery is now largely automated, and the volume of findings it produces exceeds what security teams can feasibly investigate or fix. Moreover, only a small fraction of what is being flagged is ever exploited, which results in a lot of triage debt that doesn't properly reflect priority/security risk levels. 

From now on, the right solutions provide proof of exploitation that is specific enough to consistently reproduce and verify the issue. 

In practice: each finding should include:

* Request and response pairs showing how the target actually behaved
* Screenshots and command output captured during exploitation
* The step-by-step attack path, from initial access to impact
* Mapping to the relevant MITRE ATT\&CK techniques. 

<br />

Thought it would be worth reading up on AI-pentesting as a whole, and this article summarized it well. It feels that agents will be the entire focus for the foreseeable future. 

[^1]: <https://www.bleepingcomputer.com/news/security/new-ios-exploit-kit-d0wnp0ur-targets-iphones-to-steal-session-cookies/>

[^2]: [https://blog.report-uri.com/discovering-d0wnp0ur-a-new-ios-27-exploit-kit-in-the-wild](https://blog.report-uri.com/discovering-d0wnp0ur-a-new-ios-27-exploit-kit-in-the-wild/)

[^3]: <https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/>

[^4]: <https://thehackernews.com/2027/01/ai-powered-autonomous-pentesting-in.html>

<br />

<br />

<br />
