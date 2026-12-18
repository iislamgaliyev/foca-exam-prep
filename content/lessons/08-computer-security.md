# Computer security: objectives, threats and controls

## Overview and key terms

Every organisation depends on its information systems: customer databases, accounting software, e-mail, web shops, production control. **Computer security** is the discipline that keeps these systems and their data safe from damage, theft, misuse and disruption, whether the cause is a fire, a careless employee or a criminal on the other side of the world.

This topic covers the four parts of the exam text:

1. **The concept of computer security** and the vocabulary around it: assets, vulnerabilities, threats, risks, attacks and controls.
2. **The main security objectives**: confidentiality, integrity and availability (the **CIA triad**), extended with authenticity, accountability and non-repudiation.
3. **Threats and their countermeasures**, grouped as **physical** (fire, flood, power failure, theft), **human** (errors, insiders, social engineering) and **technical** (malware, network attacks, application attacks).
4. **Administrative control**: security policies, risk management, business continuity, incident response, audits and standards such as **ISO/IEC 27001**.

The framing follows the standard textbooks: Stallings and Brown, *Computer Security: Principles and Practice*, the NIST glossary and special publications (SP 800-12, SP 800-30, SP 800-61) and the ISO/IEC 27000 family. Where textbooks use different conventions (for example the exact list of control functions), the lesson says which one it uses.

### Key terms

| Term | Meaning |
|---|---|
| Asset | Anything of value to the organisation that must be protected: hardware, software, data, people, reputation, services |
| Vulnerability | A weakness in a system, procedure or control that a threat could exploit |
| Threat | Any circumstance or event with the potential to cause harm to an asset (by exploiting a vulnerability) |
| Threat agent / actor | The person or thing that carries out a threat: a hacker, an insider, a storm |
| Attack | A deliberate attempt to exploit a vulnerability and violate security |
| Exploit | A piece of code or technique that takes advantage of a specific vulnerability |
| Risk | The potential for loss; usually measured as **likelihood × impact** |
| Control (countermeasure, safeguard) | A measure that reduces risk: a policy, procedure, device or technique |
| CIA triad | Confidentiality, integrity, availability: the three core security objectives |
| Non-repudiation | Assurance that someone cannot later deny having performed an action (e.g. sending a message) |
| Social engineering | Manipulating people into revealing information or performing actions that break security |
| Malware | Malicious software: viruses, worms, trojans, ransomware, spyware, rootkits, bots |
| Authentication | Verifying a claimed identity (password, token, fingerprint) |
| Authorisation | Deciding what an authenticated identity is allowed to do |
| Security policy | A high-level, management-approved document stating the organisation's security goals and rules |
| SLE, ARO, ALE | Single loss expectancy, annualised rate of occurrence, annualised loss expectancy (quantitative risk analysis) |
| BCP / DRP | Business continuity plan / disaster recovery plan |
| RTO / RPO | Recovery time objective (max downtime) / recovery point objective (max data loss) |
| ISMS | Information security management system, the management framework specified by ISO/IEC 27001 |

> [!NOTE]
> "Computer security", "IT security", "information security" and "cybersecurity" overlap heavily. Strictly, **information security** protects information in *any* form (also paper and speech), **computer security** focuses on computer systems and the data in them, and **cybersecurity** emphasises protection against attacks through networks. For the exam you can treat them as near-synonyms, but mention the difference if asked for a definition.

## The concept of computer security

### Definition

The NIST *Computer Security Handbook* (SP 800-12) gives the classic definition:

> **Computer security** is the protection afforded to an automated information system in order to attain the applicable objectives of preserving the **integrity**, **availability** and **confidentiality** of information system resources (hardware, software, firmware, information/data and telecommunications).

In short: computer security means protecting the **assets** of an information system so that the security **objectives** (CIA and related goals) are met, by using **controls** that reduce **risk** to an acceptable level.

### The vocabulary and how it fits together

The key terms form a chain that you should be able to explain in one breath:

- An organisation owns **assets** that have value (a customer database, a web server, the company's reputation).
- Assets have **vulnerabilities** (an unpatched server, a weak password, an unlocked server room, an untrained employee).
- **Threat agents** (a criminal, an insider, a flood) create **threats** that could exploit those vulnerabilities. A deliberate exploitation is an **attack**.
- The combination of a threat, a vulnerability and the value of the asset gives a **risk**: how likely a loss is and how bad it would be.
- The owner applies **controls** (countermeasures) to reduce vulnerabilities, block threats or limit impact, until the remaining **residual risk** is acceptable.

```mermaid
flowchart LR
    TA["Threat agent"] -->|"gives rise to"| T["Threat"]
    T -->|"exploits"| V["Vulnerability"]
    V -->|"exposes"| A["Asset"]
    A -->|"loss leads to"| R["Risk"]
    O["Owner"] -->|"values"| A
    O -->|"imposes"| C["Controls"]
    C -->|"reduce"| V
    C -->|"reduce"| R
```

This diagram follows the security concepts model from ISO/IEC 15408 (Common Criteria), also used by Stallings and Brown.

### Risk

A common qualitative formula is

$$
\text{Risk} = \text{Likelihood} \times \text{Impact}
$$

Some books write $\text{Risk} = \text{Threat} \times \text{Vulnerability} \times \text{Impact}$, which says the same thing in more detail: the likelihood of a loss depends on both how active the threat is and how weak the defences are. If any factor is zero, the risk is zero: a flood cannot hurt a server room on the fifth floor of a building on a hill (no vulnerability), and an unpatched test server holding no data has little impact.

### Types of attacks

Textbooks classify attacks in a few useful ways:

- **Passive vs active.** A *passive* attack only observes (eavesdropping, traffic analysis) and threatens confidentiality; it is hard to detect, so the defence is prevention (encryption). An *active* attack modifies data or disrupts service (masquerade, replay, modification, denial of service) and threatens integrity and availability; it is hard to prevent completely, so the focus is detection and recovery.
- **Inside vs outside.** Insiders already have legitimate access; outsiders must first get in.
- **Intentional vs accidental.** Not every threat is an attack: a power cut or a typing error can cause as much damage as a hacker.

> [!EXAMPLE] Applying the vocabulary to a web shop
> A small web shop stores customer names, addresses and card tokens in a database on a rented server.
> - **Asset**: the customer database (and the shop's reputation).
> - **Vulnerability**: the login form builds SQL queries by string concatenation; the admin panel uses the password `admin123`.
> - **Threat agent**: an online criminal group scanning the internet for weak shops.
> - **Threat**: theft of customer data (confidentiality), defacement (integrity), taking the shop offline (availability).
> - **Attack**: the criminals use SQL injection on the login form and dump the customer table.
> - **Risk**: high likelihood (automated scanners find this weakness quickly) × high impact (fines under the GDPR, lost customers) = high risk.
> - **Controls**: parameterised queries, a strong unique admin password with MFA, a web application firewall, encrypted backups, logging and monitoring.

> [!WATCH-OUT]
> Do not mix up **threat** and **vulnerability**. A threat is something that *could happen* (a burglar, a virus, a flood); a vulnerability is a *weakness* that lets it succeed (a broken lock, a missing patch, a basement server room). Organisations can rarely remove threats, but they can remove vulnerabilities. Also, **risk is never zero**: the goal of security is to reduce risk to an *acceptable* level at a reasonable cost, not to eliminate it.

## Security objectives: the CIA triad and beyond

### Definition

The three core objectives, as defined by NIST (FIPS 199) and ISO/IEC 27000:

- **Confidentiality**: information is not made available or disclosed to unauthorised individuals, entities or processes. This includes **privacy**: individuals control what information about them is collected and to whom it is disclosed.
- **Integrity**: guarding against improper modification or destruction of information. This covers **data integrity** (data is changed only in authorised ways) and **system integrity** (the system performs its function unimpaired, free of unauthorised manipulation).
- **Availability**: timely and reliable access to and use of information and systems for authorised users.

Two further objectives appear in most definitions (Stallings and Brown, NIST):

- **Authenticity**: the property of being genuine and verifiable; users are who they say they are, and each input comes from a trusted source. Achieved through **authentication**.
- **Accountability**: actions of an entity can be traced uniquely to that entity. It supports **non-repudiation** (a sender cannot deny having sent a message, a receiver cannot deny having received it), deterrence, intrusion detection and legal action. It requires **identification**, **authentication** and **audit logs**.

### Intuition

Think of a bank account statement:

- **Confidentiality**: nobody except you and the bank can see your balance.
- **Integrity**: nobody can silently change your balance from 1,000 EUR to 10 EUR.
- **Availability**: you can see your balance whenever you open the banking app.
- **Authenticity**: when the bank's app says "transfer completed", the message really comes from the bank.
- **Non-repudiation**: if you signed a transfer with your phone, you cannot later claim you never ordered it.

### Typical threats and controls per objective

| Objective | Typical violation | Typical controls |
|---|---|---|
| Confidentiality | Eavesdropping, data theft, shoulder surfing, lost laptop | Encryption, access control, authentication, data classification, clean-desk policy |
| Integrity | Unauthorised modification, malware, man-in-the-middle, input errors | Hash functions, message authentication codes, digital signatures, input validation, version control, access control |
| Availability | Denial of service, hardware failure, power cut, ransomware, natural disaster | Redundancy (RAID, clusters), backups, UPS and generators, DDoS protection, BCP/DRP |
| Authenticity | Spoofing, phishing sites, forged messages | Authentication (MFA), certificates, digital signatures |
| Accountability / non-repudiation | User denies an action, anonymous misuse | Unique user IDs, audit logs, digital signatures, timestamps |

### The Parkerian hexad (optional extension)

Donn Parker argued that CIA is not enough and proposed six elements: **confidentiality, possession (control), integrity, authenticity, availability and utility**. *Possession* covers losing control of data even without disclosure (a stolen but encrypted backup tape), and *utility* covers data that is still there but useless (data encrypted with a lost key). The hexad is not required, but mentioning it shows breadth.

> [!EXAMPLE] Which objective is violated?
> 1. A hospital's patient records are posted on a public forum. **Confidentiality** (and privacy).
> 2. A student changes his exam grade in the university database. **Integrity** (data integrity).
> 3. Ransomware encrypts all file servers of a company; nobody can work. **Availability** (and, since the files are modified, also integrity).
> 4. A trojan silently modifies the operating system so it hides certain processes. **System integrity**.
> 5. An e-mail that looks like it is from the CEO asks the finance team for an urgent transfer. **Authenticity**.
> 6. A manager claims she never approved a large purchase, and the system has no record of who clicked "approve". A failure of **accountability / non-repudiation**.
> 7. A stolen backup tape is fully encrypted, so nothing is disclosed. In the CIA model nothing is violated; in the Parkerian hexad **possession** is lost.

> [!WATCH-OUT]
> The objectives can **conflict**. More encryption and stricter access control improve confidentiality but can hurt availability (a lost key makes data unusable). Keeping many copies improves availability but increases the chance of disclosure. Good security is a balance chosen according to the value of the asset. Also remember that **authentication is not authorisation**: proving who you are is different from being allowed to do something.

### Levels of impact

FIPS 199 rates the impact of losing each objective as **low**, **moderate** or **high**. A public website might have low confidentiality impact (the data is public anyway) but moderate availability impact; a payroll system has high confidentiality and integrity impact. This is the basis of **security categorisation**: protect each system according to its worst-case impact.

## Classifying security controls

### Definition

A **control** (safeguard, countermeasure) is any administrative, technical or physical measure that modifies risk. Controls are classified in two independent ways.

**By type (how the control is implemented):**

| Type | Also called | Examples |
|---|---|---|
| **Administrative** | Managerial, procedural | Security policy, risk assessment, awareness training, background checks, separation of duties, incident response plan, audits |
| **Technical** | Logical | Firewalls, encryption, passwords and MFA, access control lists, antivirus, IDS/IPS, audit logging |
| **Physical** | | Locks, fences, guards, badges, CCTV, mantraps, fire suppression, UPS, locked server racks |

NIST SP 800-53 uses a slightly different split: **management, operational and technical** controls. "Operational" controls are carried out mainly by people (e.g. physical security, backups, awareness training), so they overlap with both the administrative and physical types above. This lesson uses the common **administrative / technical / physical** split.

**By function (what the control does in time):**

| Function | Purpose | Examples |
|---|---|---|
| **Deterrent** | Discourages the attacker from trying | Warning signs, visible cameras, login banners, publicised penalties |
| **Preventive** | Stops the incident from happening | Firewall, door locks, encryption, MFA, separation of duties, input validation |
| **Detective** | Identifies an incident during or after it happens | IDS, log review, CCTV recording, audits, smoke detectors, file-integrity monitoring |
| **Corrective** | Limits damage and fixes the problem after an incident | Antivirus removing malware, patching the exploited hole, quarantining a host, sprinkler system |
| **Recovery** | Restores normal operation | Restoring from backup, hot site failover, DRP |
| **Compensating** | An alternative control used when the primary one is not feasible | Extra log review and supervision where separation of duties is impossible in a small firm |

Some books also list **directive** controls (policies telling people what to do). Every control has both a type and a function: they are two axes of the same matrix.

### Intuition

Think of protecting a house. A "beware of the dog" sign is *deterrent*. A strong lock is *preventive*. A burglar alarm is *detective*. Calling a locksmith to change a forced lock is *corrective*. Insurance money that buys you a new TV is a form of *recovery* (and risk transfer). If you cannot afford a lock on one window, nailing it shut and asking a neighbour to watch is *compensating*.

### Defence in depth

No single control is perfect, so controls are **layered**: physical security around the building, network firewalls at the perimeter, host firewalls and antivirus on each machine, access control in the application, encryption of the data itself, plus policies and training for people. An attacker must defeat several independent layers. This principle is called **defence in depth** (or layered security).

```mermaid
flowchart LR
    P["Policies, procedures, awareness"] --> PH["Physical security"]
    PH --> N["Network perimeter: firewall, IDS/IPS"]
    N --> H["Host: hardening, antivirus, patches"]
    H --> AP["Application: authentication, access control"]
    AP --> D["Data: encryption, backups"]
```

> [!EXAMPLE] Classifying controls in a scenario
> A company introduces these measures. Classify each by type and function.
>
> | Measure | Type | Function |
> |---|---|---|
> | A banner on the login screen: "Unauthorised access is a criminal offence" | Technical (shown by the system) | Deterrent |
> | Badge readers on the server room door | Physical | Preventive |
> | Weekly review of firewall logs by the security officer | Administrative (procedure) | Detective |
> | Intrusion detection system on the network | Technical | Detective |
> | Nightly backups and a tested restore procedure | Technical (backup) and administrative (procedure) | Recovery |
> | Mandatory annual security awareness training | Administrative | Preventive (and deterrent) |
> | CCTV cameras in the car park | Physical | Detective (recording) and deterrent (visible) |
> | Antivirus that quarantines infected files | Technical | Corrective (and detective) |
> | Two-person approval for payments over 10,000 EUR | Administrative | Preventive |
> | In a 3-person firm, the owner reviews every payment because separation of duties is impossible | Administrative | Compensating |

> [!WATCH-OUT]
> A single control can have **more than one function**: visible CCTV deters and detects; antivirus detects and corrects. In the exam, name the main function and briefly mention the second. Also note that a login banner is a *technical* means of delivering a *deterrent* message; the classification by type looks at **how** the control is implemented. Do not say "a firewall is administrative" because a policy requires it: the policy is administrative, the firewall itself is technical.

## Physical threats and countermeasures

### Definition

**Physical threats** endanger the hardware, the buildings, the infrastructure (power, cooling, cabling) and the people of an information system. They are often underestimated because they are not "high-tech", yet a fire or flood can destroy everything at once. Stallings and Brown group them into:

- **Natural (environmental) disasters**: earthquake, flood, storm, lightning, fire caused by nature, extreme temperature and humidity, dust.
- **Technical (infrastructure) failures**: power outages, voltage spikes and sags, failure of air conditioning, water leaks from pipes, hardware failure (disk crashes), electromagnetic interference.
- **Human-caused physical threats**: theft of equipment (laptops, disks, phones), vandalism and sabotage, unauthorised physical entry, accidental damage (coffee spilled on a server), terrorism.

### Intuition

A perfectly configured firewall is useless if a thief can walk into the server room and carry the server out, or if the server room sits in a basement next to the river. Physical security is the **foundation layer**: all logical controls assume that attackers cannot touch the hardware.

### Countermeasures

| Threat | Countermeasures |
|---|---|
| Natural disasters (flood, earthquake, storm) | **Site selection** (avoid flood plains, basements, earthquake zones); raised floors; water sensors; building standards; geographically separate **backup sites**; insurance |
| Fire | Smoke and heat detectors; **fire suppression** (gas systems such as inert gas or FM-200 in server rooms, because water damages electronics; pre-action sprinklers); fire-resistant walls and safes; no-smoking rules; fire extinguishers of the right class |
| Power problems | **UPS** (uninterruptible power supply) to bridge short outages and clean the power; **generators** for long outages; surge protectors; redundant power feeds from different substations |
| Temperature, humidity, dust | **HVAC** (air conditioning) with monitoring and alarms; hot-aisle/cold-aisle layout; air filters |
| Hardware failure | **Redundancy**: RAID, redundant power supplies, clusters; maintenance contracts; spare parts; monitoring disk health; backups |
| Theft, vandalism, unauthorised entry | Perimeter fences and lighting; **physical access control** (locks, badge readers, biometrics, PIN pads); **mantraps** (two-door entry booths) against tailgating; security guards; visitor logs and escorts; **CCTV**; cable locks for laptops; locked racks; **full-disk encryption** so a stolen device leaks no data |
| Disaster affecting the whole site | **Backup sites**: hot, warm or cold (below); off-site backups; a disaster recovery plan |
| Disposal of old equipment | Secure wiping or physical destruction (shredding, degaussing) of disks before disposal |

### Backup sites

| Site | What it contains | Time to resume | Cost |
|---|---|---|---|
| **Hot site** | Fully equipped and running, with current (often real-time replicated) data | Minutes to hours | Highest |
| **Warm site** | Hardware and network in place, but data and some systems must be restored and configured | Hours to a few days | Medium |
| **Cold site** | Only space, power, cooling and cabling; no ready hardware or data | Days to weeks | Lowest |

Other options are a **mirrored site** (two sites running in parallel, near-zero downtime), a **reciprocal agreement** with another organisation, **mobile sites** (equipment in trailers) and **cloud-based disaster recovery**. The choice depends on the RTO (see the business continuity section).

> [!EXAMPLE] Securing a small company's server room
> A 60-person accounting firm has its servers in a storeroom in the basement, next to the kitchen. A physical risk review finds:
> - **Flood risk** from the basement location and kitchen pipes. Countermeasure: move the servers to an upper-floor room, put equipment on raised racks, add a water sensor.
> - **No access control**: the cleaner has a key. Countermeasure: a badge reader that logs every entry, keys only for two IT staff, escorted access for others.
> - **Power cuts** happen a few times a year. Countermeasure: a UPS that gives 20 minutes of runtime and shuts the servers down cleanly; for a firm this size a generator is probably not worth the cost.
> - **Overheating** in summer. Countermeasure: a dedicated air-conditioning unit with a temperature alarm.
> - **Fire**. Countermeasure: smoke detector connected to the alarm system and a CO₂ extinguisher (not water) next to the door.
> - **Whole-site loss**. Countermeasure: encrypted nightly backups to a cloud provider, plus a contract with a provider for a warm site.

> [!WATCH-OUT]
> - **Water sprinklers** in a server room can destroy the equipment they are supposed to protect; gas-based suppression or pre-action systems are preferred. (Gas systems also require safety procedures for people in the room.)
> - A **UPS is not a generator**: it bridges minutes, not hours. For long outages you need a generator; the UPS covers the seconds until the generator starts.
> - Backups stored **in the same room** as the servers are lost in the same fire. Keep at least one copy off-site.
> - A hot site is not automatically the "best" answer: it is the most expensive. Choose the cheapest site that still meets the RTO.

## Human threats: errors, insiders and social engineering

### Definition

**Human threats** come from the actions (or failures to act) of people. Surveys such as the Verizon Data Breach Investigations Report consistently find that the human element is involved in the majority of breaches. The main groups:

- **Errors and omissions** (unintentional): typing mistakes, deleting the wrong file, misconfiguring a cloud storage bucket so that it is public, sending an e-mail with personal data to the wrong recipient, losing a laptop, forgetting to apply a patch.
- **Insider threats** (intentional): current or former employees, contractors or partners who misuse legitimate access, for revenge, money, ideology or coercion. Examples: fraud, theft of trade secrets, sabotage, selling customer data.
- **Outsider human threats**: criminals, hacktivists, competitors (industrial espionage), nation-state groups, **script kiddies** (unskilled attackers using ready-made tools).
- **Social engineering**: manipulating people psychologically into breaking security procedures. It exploits trust, fear, urgency, authority, curiosity and helpfulness.

### Social engineering techniques

| Technique | How it works |
|---|---|
| **Phishing** | Mass e-mails that imitate a trusted organisation and lure victims to a fake website or a malicious attachment |
| **Spear phishing** | Targeted phishing aimed at a specific person or group, using personal details to appear credible |
| **Whaling** | Spear phishing aimed at senior executives ("big fish") |
| **Business e-mail compromise (BEC) / CEO fraud** | Impersonating an executive or supplier to order an urgent payment or change bank details |
| **Vishing / smishing** | Phishing by voice call / by SMS text message |
| **Pretexting** | Inventing a scenario (pretext) to gain trust, e.g. calling as "IT support" to ask for a password |
| **Baiting** | Leaving infected USB sticks labelled "Salaries 2026" in the car park, or offering free downloads |
| **Quid pro quo** | Offering a service or gift in exchange for information ("free help with your PC if you give me remote access") |
| **Tailgating / piggybacking** | Following an authorised person through a secured door (tailgating: without their consent; piggybacking: with it) |
| **Shoulder surfing** | Watching someone type a password or PIN |
| **Dumpster diving** | Searching rubbish for documents, notes with passwords or old hardware |
| **Watering hole** | Infecting a website that the target group often visits |

### Intuition

Attackers take the path of least resistance. Breaking strong encryption is practically impossible; convincing a busy receptionist that you are the new IT contractor takes five minutes. Technology protects systems, but people operate them, and people can be tricked or can make mistakes.

> [!EXAMPLE] Anatomy of a CEO-fraud attack
> 1. **Reconnaissance**: the attacker reads the company website and LinkedIn: the CEO is at a conference abroad this week; Anna works in accounts payable.
> 2. **Pretext**: an e-mail to Anna from "the CEO" (from a look-alike domain, `examp1e.com` instead of `example.com`): "I'm closing a confidential acquisition. Transfer 48,000 EUR to this account today. Don't discuss it with anyone, I'm in meetings and can't take calls."
> 3. **Psychological levers**: **authority** (the CEO), **urgency** (today), **secrecy** (don't tell anyone), unavailability (can't call back).
> 4. **Result without controls**: Anna pays; the money is gone within hours.
> 5. **Controls that would stop it**: awareness training that teaches these red flags; a procedure that any payment request by e-mail must be verified by calling a known number (out-of-band verification); **two-person approval** for transfers above a threshold; e-mail filtering that flags external senders and look-alike domains (DMARC, SPF, DKIM).

> [!WATCH-OUT]
> - **Tailgating vs piggybacking**: many sources use them as synonyms. Where they are distinguished, piggybacking means the authorised person *knowingly* lets the intruder in (holding the door), tailgating means they do not notice.
> - **Phishing is social engineering, not malware**. A phishing e-mail may *deliver* malware, but the attack itself works by deceiving a person.
> - Do not forget **unintentional** human threats. Errors and omissions cause a large share of incidents; malice is not required.

## Countermeasures against human threats

### Definition

**Personnel security** (human resources security in ISO/IEC 27001) is the set of controls that reduce the risk from people across the whole employment life cycle: **before** hiring, **during** employment and **at termination**. Most of these controls are **administrative**.

### The main controls

**Before employment**
- **Background checks** (screening): verifying identity, qualifications, references and, where legal and proportionate, criminal records, especially for sensitive roles.
- **Employment agreements**: confidentiality / non-disclosure agreements (NDAs), acceptable use policy signed before access is given.

**During employment**
- **Security awareness training**: regular, short, practical training on phishing, passwords, clean desk, reporting incidents; **simulated phishing campaigns** to measure and improve behaviour.
- **Least privilege**: each user gets only the access needed for the job, and no more. Combined with **need to know** for confidential information.
- **Separation (segregation) of duties**: no single person controls all steps of a critical process. The person who creates a supplier should not be the person who approves payments to it; a developer should not deploy his own code to production unaided. Fraud then requires **collusion** of two or more people.
- **Job rotation**: employees periodically move between roles. This spreads knowledge (no single point of failure) and helps uncover fraud, because a successor may notice irregularities.
- **Mandatory vacation**: employees in sensitive positions must take consecutive days off (often one or two weeks), during which someone else does their job. Fraud schemes that need daily maintenance tend to be discovered.
- **Dual control / two-person rule**: certain actions need two people at the same time (opening a vault, approving large payments, using a root key).
- **Clean desk and clear screen policies**: no confidential papers left on desks, screens locked when away.
- **Disciplinary process**: known, fair consequences for violations (also a deterrent).
- **Monitoring and logging** of user activity, with users informed in the acceptable use policy.

**At termination or change of role**
- **Prompt revocation** of all accounts, badges and keys (ideally on the last day, before the person leaves the building in hostile terminations).
- Return of company equipment; reminder of continuing confidentiality obligations; **exit interview**.
- **Access reviews** when people change roles, to prevent **privilege creep** (collecting rights from every previous job).

### Intuition

You cannot patch a human, but you can (1) choose trustworthy people, (2) train them, (3) design processes so that one mistake or one dishonest person cannot cause a disaster, and (4) remove access quickly when it is no longer needed.

> [!EXAMPLE] Matching controls to human threats
>
> | Threat | Best-matching control(s) | Why |
> |---|---|---|
> | A payroll clerk creates a fictitious employee and pays himself a second salary | Separation of duties (adding employees vs running payroll); mandatory vacation | One person can no longer do both steps; during his absence the fake employee is noticed |
> | An employee clicks a phishing link | Awareness training, simulated phishing, MFA (technical backup) | Training reduces clicks; MFA limits damage if the password is stolen |
> | A sysadmin who was fired last week logs in remotely and deletes backups | Prompt account revocation at termination; logging | Access should have ended on the last day |
> | A marketing intern can read the HR salary folder | Least privilege, access reviews | Interns need only marketing data |
> | An accountant has worked alone on the same supplier accounts for 12 years, never taking leave | Job rotation, mandatory vacation | Long unsupervised control of one area hides fraud |
> | A new hire for a database administrator role has a fake degree | Background check | Verification before access is granted |

> [!WATCH-OUT]
> - **Least privilege vs need to know**: least privilege is about *permissions* (what you can do); need to know is about *information* (what you may see), even if your clearance level would allow more. They are related but not identical.
> - **Separation of duties** prevents fraud by a single person, but it can be **defeated by collusion**. Job rotation and mandatory vacation help detect that.
> - In small organisations full separation of duties may be impossible; then use **compensating controls** such as management review of logs and reconciliations.

## Malware

### Definition

**Malware** (malicious software) is a program inserted into a system, usually covertly, with the intent of compromising the confidentiality, integrity or availability of the victim's data, applications or operating system (NIST SP 800-83). The main types are distinguished by **how they spread** and **what they do (payload)**.

| Type | How it spreads | What it does / key feature |
|---|---|---|
| **Virus** | Attaches itself to a host file or program (or boot sector, or macro in a document); spreads when the infected host is **run by a user** and copied | Replicates by infecting other files; payload may delete or corrupt data |
| **Worm** | **Self-propagating** over networks, exploiting vulnerabilities; **no host file and no user action needed** | Spreads extremely fast (e.g. WannaCry 2017, Conficker); consumes bandwidth, often carries other payloads |
| **Trojan horse** | Disguised as **useful or legitimate software**; the user installs it voluntarily | Performs hidden malicious functions; does **not** replicate itself |
| **Ransomware** | Usually via phishing, exploited vulnerabilities or stolen remote-access credentials | Encrypts the victim's files (and often steals them first: double extortion) and demands a ransom |
| **Spyware** | Bundled with software, trojans, drive-by downloads | Secretly collects information: browsing habits, credentials |
| **Keylogger** | Usually a form of spyware | Records keystrokes to capture passwords and card numbers |
| **Adware** | Bundled with free software | Displays unwanted advertising; often also tracks the user |
| **Rootkit** | Installed after an attacker gains administrator (root) rights | Hides the attacker's presence and other malware by modifying the OS or firmware; very hard to detect and remove |
| **Backdoor (trapdoor)** | Planted by a developer or by malware | A secret entry point that bypasses normal authentication |
| **Bot / botnet** | Infected machines ("zombies") controlled remotely through a **command-and-control (C&C)** server by a "bot herder" | Used for DDoS attacks, spam, credential stuffing, cryptomining |
| **Logic bomb** | Hidden in legitimate code, often by an insider | Triggers when a condition is met (a date, the author's name removed from payroll) |
| **Fileless malware** | Lives in memory and uses legitimate system tools (e.g. PowerShell) | Leaves few files on disk, evading signature-based antivirus |

### Intuition

The simplest way to remember the three classics:

- A **virus** needs a **host** and a **human**: like a biological virus, it needs a cell (file) to infect and someone to spread it (running the file, sharing a USB stick).
- A **worm** needs **neither**: it crawls through the network on its own.
- A **trojan** is a **disguise**: it does not spread itself; it tricks you into installing it, like the wooden horse of Troy.

### Malware countermeasures

- **Antivirus / anti-malware** with up-to-date signatures plus **heuristic and behaviour-based detection** (to catch new variants); **EDR** (endpoint detection and response) on modern networks.
- **Patching** operating systems and applications promptly (worms exploit known, unpatched vulnerabilities).
- **Least privilege**: users do not work as administrators, so malware runs with limited rights.
- **Application allow-listing**: only approved programs may run.
- **E-mail and web filtering**; disabling macros in documents from the internet; blocking executable attachments.
- **Awareness training** (do not open unexpected attachments or plug in unknown USB sticks).
- **Network segmentation** to limit how far a worm or ransomware can spread.
- **Offline / immutable backups** as the main defence against ransomware: if you can restore, you do not need to pay.

> [!EXAMPLE] Identifying the malware type
> 1. A user downloads a "free PDF converter". It converts files, but it also opens a hidden remote connection to the attacker. **Trojan** (with a backdoor).
> 2. Within an hour, a program spreads to 3,000 unpatched Windows machines in a company network through a file-sharing vulnerability, without anyone clicking anything. **Worm**.
> 3. A Word document with an embedded macro infects other documents on the same computer when opened. **(Macro) virus**.
> 4. All file shares become unreadable and a note demands 2 bitcoin for the decryption key. **Ransomware**.
> 5. Antivirus shows a clean system, yet the machine sends spam at night; a forensic analysis finds a modified kernel driver hiding the spam process. **Rootkit** hiding a **bot** that is part of a **botnet**.
> 6. A developer adds code that deletes the customer database if his account is ever disabled. **Logic bomb** (an insider threat).

> [!WATCH-OUT]
> - The classic exam trap: **virus vs worm**. The deciding question is "does it need a host program and user action to spread?" Yes: virus. No, it propagates by itself over the network: worm.
> - A **trojan does not self-replicate**. If the description says it "copies itself to other computers", it is not (only) a trojan.
> - **Paying a ransom** does not guarantee recovery and funds crime; the real defence is tested, offline backups plus prevention.
> - Antivirus based only on **signatures** cannot detect brand-new (zero-day) malware; behaviour-based detection and other layers are needed.

## Network and application attacks

### Definition

Besides malware, technical threats include attacks that abuse network protocols, authentication mechanisms and software bugs.

### Network attacks

- **Denial of service (DoS)**: an attack that prevents authorised access to resources or delays time-critical operations, typically by flooding a server with traffic or requests (e.g. SYN flood, HTTP flood) or by crashing it with malformed input. It targets **availability**.
- **Distributed denial of service (DDoS)**: a DoS launched from many machines at once, usually a **botnet**, which makes simple IP blocking useless. **Amplification / reflection** attacks send small requests with a forged source address to servers (DNS, NTP, memcached) that send much larger replies to the victim.
- **Sniffing (eavesdropping)**: capturing network traffic with a packet analyser to read unencrypted data such as passwords. A **passive** attack on confidentiality.
- **Spoofing**: falsifying an identity: **IP spoofing** (forged source address), **MAC spoofing**, **ARP spoofing / poisoning** (claiming another device's IP address on a LAN), **DNS spoofing / cache poisoning** (redirecting a domain name to a malicious IP), **e-mail spoofing** (forged sender address).
- **Man-in-the-middle (MITM)**: the attacker secretly relays and possibly alters communication between two parties who believe they talk directly to each other (often enabled by ARP spoofing or a rogue Wi-Fi access point, an "evil twin"). Attacks confidentiality and integrity.
- **Replay attack**: capturing a valid message (e.g. an authentication exchange) and resending it later. Countered by timestamps, nonces and session tokens.
- **Session hijacking**: stealing a valid session cookie to take over a logged-in session.

### Password attacks

- **Brute force**: trying every possible combination.
- **Dictionary attack**: trying common words and known leaked passwords.
- **Credential stuffing**: using username/password pairs leaked from one site on other sites (works because people reuse passwords).
- **Password spraying**: trying one common password (e.g. `Winter2026!`) against many accounts, to avoid lockouts.
- **Rainbow table attack**: using precomputed hash-to-password tables against stolen password hashes. Defeated by **salting** (a random value added to each password before hashing).

The size of the search space grows exponentially with length: with an alphabet of $N$ symbols and length $L$ there are $N^L$ possible passwords.

$$
\text{worst-case time} = \frac{N^L}{\text{guesses per second}}
$$

### Application attacks

- **SQL injection**: user input is inserted into an SQL statement without proper handling, so the attacker can change the query's meaning (read, modify or delete data, bypass login).
- **Cross-site scripting (XSS)**: an attacker injects malicious script into a web page that other users view; the script runs in the victims' browsers with the site's privileges (steals session cookies, performs actions). Types: stored, reflected, DOM-based.
- **Cross-site request forgery (CSRF)**: tricks a logged-in user's browser into sending an unwanted request to a site where they are authenticated.
- **Buffer overflow**: a program writes more data into a fixed-size memory buffer than it can hold, overwriting adjacent memory; an attacker can crash the program or inject and execute code. Typical in C/C++ code that does not check lengths.
- **Zero-day exploit**: an attack on a vulnerability that is unknown to the vendor or for which no patch exists yet ("zero days" to fix it). Signature-based defences cannot recognise it.
- **Advanced persistent threat (APT)**: a long-running, well-resourced, stealthy campaign (often state-sponsored) that combines many of the techniques above.

> [!EXAMPLE] SQL injection, step by step
> A login form runs this query, built by concatenating strings:
>
> ```sql
> SELECT * FROM users WHERE username = '<input1>' AND password = '<input2>';
> ```
>
> The attacker types `admin' --` as the username and anything as the password. The query becomes:
>
> ```sql
> SELECT * FROM users WHERE username = 'admin' --' AND password = 'x';
> ```
>
> Everything after `--` is a comment, so the password check disappears and the attacker is logged in as `admin`. The fix is a **parameterised query (prepared statement)**, where input is always treated as data, never as SQL code:
>
> ```sql
> SELECT * FROM users WHERE username = $1 AND password_hash = $2;
> ```
>
> Additional layers: input validation, least-privilege database accounts, a web application firewall, and storing password hashes instead of passwords.

> [!EXAMPLE] How long does a brute-force attack take?
> An attacker can test $10^{10}$ password hashes per second (a realistic figure for a GPU rig against a fast, unsalted hash).
> - 8 lowercase letters: $26^8 = 208\,827\,064\,576 \approx 2.09 \times 10^{11}$ combinations. Worst case $\frac{2.09 \times 10^{11}}{10^{10}} \approx 21$ seconds.
> - 8 characters from upper- and lowercase letters and digits ($N = 62$): $62^8 \approx 2.18 \times 10^{14}$, about $2.18 \times 10^4$ seconds, roughly **6 hours**.
> - 12 characters from all 95 printable ASCII characters: $95^{12} \approx 5.4 \times 10^{23}$, about $5.4 \times 10^{13}$ seconds, roughly **1.7 million years**.
>
> Lesson: **length** matters more than anything else, and slow, salted hash functions (bcrypt, scrypt, Argon2) cut the guessing rate by many orders of magnitude.

> [!WATCH-OUT]
> - **DoS attacks availability**, not confidentiality; no data is necessarily stolen.
> - **Sniffing is passive, spoofing is active**: one listens, the other lies about identity. MITM usually combines both.
> - **SQL injection vs XSS**: SQL injection attacks the **database on the server**; XSS runs script in **other users' browsers**. The fixes differ: parameterised queries for SQLi, output encoding/escaping and a Content Security Policy for XSS.
> - Input validation alone is not a sufficient fix for SQL injection; parameterised queries are the primary defence.

## Technical countermeasures

### Definition

**Technical (logical) controls** are implemented through hardware, software or firmware. The most important ones:

**Firewalls** control traffic between networks of different trust levels according to a rule set (default rule: deny everything not explicitly allowed).
- **Packet-filtering firewall**: checks each packet's header (source/destination IP, port, protocol) in isolation. Fast but simple.
- **Stateful inspection firewall**: also tracks the state of connections, so it allows reply packets only for connections opened from inside.
- **Application-level gateway (proxy)** and **next-generation firewall (NGFW)**: inspect the content of the application protocol (HTTP, SMTP), can identify applications and users.
- **Web application firewall (WAF)**: filters HTTP traffic to a web application, blocking SQL injection and XSS patterns.
- A **DMZ** (demilitarised zone) is a separate network segment for public-facing servers (web, mail), between the internet and the internal network, so a compromised web server does not give direct access to internal systems.

**Intrusion detection and prevention**
- An **IDS** (intrusion detection system) **monitors and alerts**: it watches traffic (NIDS) or a host (HIDS) and raises an alarm. It is a **detective** control.
- An **IPS** (intrusion prevention system) sits **inline** and can **block** the malicious traffic automatically. It is **preventive**.
- Detection methods: **signature-based** (matches known attack patterns; accurate but misses new attacks) and **anomaly-based** (learns normal behaviour and flags deviations; can detect new attacks but produces more **false positives**).
- **SIEM** (security information and event management) collects and correlates logs from many sources.

**Encryption**
- **Symmetric** encryption (AES): one shared secret key; fast; problem of key distribution.
- **Asymmetric (public-key)** encryption (RSA, elliptic curves): a public key to encrypt or verify, a private key to decrypt or sign; solves key distribution; slower. In practice both are combined (e.g. TLS).
- **Hash functions** (SHA-256): a fixed-length fingerprint; any change in the data changes the hash (**integrity**).
- **Digital signatures**: the hash of a message encrypted with the sender's private key; provides **integrity, authenticity and non-repudiation**.
- **Certificates and PKI**: a certificate authority binds a public key to an identity.
- Protect data **at rest** (full-disk encryption, database encryption), **in transit** (TLS/HTTPS, VPN, SSH) and increasingly **in use**.

**Other technical controls**
- **Patch and vulnerability management**: scanning for vulnerabilities, applying security updates promptly according to severity.
- **System hardening**: removing unnecessary services and accounts, changing default passwords, secure configuration baselines.
- **Antivirus / EDR** (see the malware section).
- **Backups** following the **3-2-1 rule**: at least **3** copies of the data, on **2** different types of media, with **1** copy off-site (and, against ransomware, one offline or immutable copy).
- **Logging and monitoring**: audit logs of logins, privilege use and changes, protected from tampering and reviewed regularly; they support **accountability** and incident investigation.
- **Network segmentation and VPNs**; **data loss prevention (DLP)** tools that block confidential data from leaving the network.

> [!EXAMPLE] Choosing the right technical control
>
> | Problem | Control | Objective protected |
> |---|---|---|
> | Employees use public Wi-Fi when travelling | VPN (encryption in transit) | Confidentiality, integrity |
> | Laptops are sometimes stolen | Full-disk encryption | Confidentiality |
> | Need to prove a contract file has not been altered and who signed it | Digital signature | Integrity, authenticity, non-repudiation |
> | Internet traffic must reach the web server but not the HR database | Firewall with a DMZ | Confidentiality, integrity |
> | Want to know if someone is scanning the network | IDS (alerts) | Detection |
> | Want suspicious traffic dropped automatically | IPS (inline) | Prevention |
> | Ransomware could encrypt the file server | 3-2-1 backups with an offline copy | Availability |
> | Known vulnerability published in the web server software | Patch management | All three |

> [!WATCH-OUT]
> - **IDS detects, IPS prevents.** An IDS only alerts; an IPS sits in the traffic path and blocks. A badly tuned IPS can block legitimate traffic (false positives hurt availability).
> - **Encryption does not provide integrity on its own**; use hashes, MACs or authenticated encryption. **Hashing is not encryption**: a hash cannot be "decrypted".
> - A firewall does not stop attacks that come through allowed channels (an SQL injection over port 443 to the web server, or a phishing e-mail). It is one layer of defence in depth, not a complete solution.
> - **RAID and replication are not backups**: they copy deletions and ransomware encryption too.

## Authentication and access control

### Definition

Access control answers three questions, often summarised as **IAAA**: **Identification** (who do you claim to be? a username), **Authentication** (prove it), **Authorisation** (what may you do?) and **Accountability** (what did you do? logged).

### Authentication factors

| Factor | Examples | Weakness |
|---|---|---|
| **Something you know** (knowledge) | Password, PIN, answer to a security question | Can be guessed, phished, reused |
| **Something you have** (possession) | Smart card, hardware token, phone with an authenticator app, security key (FIDO2) | Can be lost or stolen |
| **Something you are** (inherence, biometrics) | Fingerprint, face, iris, voice | Cannot be changed if compromised; false accept / false reject errors |
| Somewhere you are / something you do (sometimes added) | Location, typing rhythm | Usually supporting factors only |

**Multi-factor authentication (MFA)** combines factors from **at least two different categories**. A password plus a code from an authenticator app is MFA; a password plus a security question is **not** (both are "something you know"). Biometric systems are compared by the **false acceptance rate (FAR)**, the **false rejection rate (FRR)** and the **crossover error rate (CER)**, where FAR = FRR; a lower CER means a more accurate system.

Good password practice (NIST SP 800-63B): long passphrases, checks against lists of breached passwords, no forced periodic changes without reason, rate limiting of login attempts, and storing passwords only as **salted, slow hashes**.

### Access control models

- **Discretionary access control (DAC)**: the **owner** of a resource decides who may access it (e.g. file permissions in Windows or Unix, sharing a document). Flexible, but users can make mistakes and malware running as the user inherits all their rights.
- **Mandatory access control (MAC)**: the **system** enforces access based on **security labels**: each subject has a **clearance** and each object a **classification** (e.g. Top Secret, Secret, Confidential, Unclassified). Users cannot change the rules. Used in military and government systems (e.g. the Bell–LaPadula model: "no read up, no write down" for confidentiality).
- **Role-based access control (RBAC)**: permissions are assigned to **roles** (Accountant, Nurse, Teacher), and users are assigned to roles. Easy to manage in organisations, supports least privilege and separation of duties.
- **Attribute-based access control (ABAC)**: decisions based on attributes of the user, resource and environment (department = HR AND time = working hours AND device = managed). Very fine-grained.
- **Rule-based** access control: global rules applied to everyone, such as firewall rules or "no logins between 22:00 and 06:00".

> [!EXAMPLE] Choosing an access control model
> - A hospital has 2,000 staff in 15 job types. Nurses read and update records of patients on their ward; doctors also prescribe; billing staff see only invoices. **RBAC**: define the roles once, then assign each new employee to a role. When a nurse becomes a ward manager, change her role instead of 30 individual permissions.
> - A defence ministry classifies documents as Secret or Top Secret; staff have clearances; nobody may decide to share a Top Secret file on their own. **MAC**.
> - Students sharing their own project folders with classmates in a cloud drive. **DAC**.
> - Access only from company laptops during office hours for users in the Finance department. **ABAC** (or rule-based for the time restriction).

> [!EXAMPLE] Is it MFA?
> 1. Password + PIN: **no** (two knowledge factors).
> 2. Bank card + PIN at an ATM: **yes** (possession + knowledge).
> 3. Password + one-time code sent to your phone: **yes** (knowledge + possession), though SMS codes are weaker than an authenticator app because of SIM-swap attacks.
> 4. Fingerprint to unlock a phone that then holds a passkey: **yes** (inherence + possession).
> 5. Two different passwords: **no**.

> [!WATCH-OUT]
> - MFA means **different categories**, not just "two steps". Two passwords are single-factor.
> - In **DAC the owner decides**; in **MAC the system (labels) decides**; in **RBAC the role decides**. A common confusion is MAC (mandatory access control) with MAC address or with message authentication code: three different things with the same acronym.
> - Biometrics are **identifiers that cannot be revoked**: if a fingerprint template leaks, you cannot issue the user new fingers. Store templates securely and combine biometrics with another factor.

## Administrative control: policies, standards and governance

### Definition

**Administrative controls** (also called managerial or procedural controls) are the policies, procedures, standards, guidelines and management activities that direct how an organisation protects its information. They define **what** must be protected, **who** is responsible and **how** people must behave. Technical and physical controls are selected and operated **because** an administrative control (a policy or a risk decision) requires them.

Main administrative controls:

- **Information security policy** and supporting documents (the policy hierarchy below).
- **Security organisation and roles**: senior management is ultimately accountable; a **CISO** (chief information security officer) leads the programme; **data owners** classify data and approve access; **data custodians** (IT) implement controls; users follow the rules.
- **Asset management and data classification**: an inventory of assets with owners; classification levels such as *Public, Internal, Confidential, Restricted* (business) or *Unclassified, Confidential, Secret, Top Secret* (government), each with handling rules.
- **Risk management** (next section).
- **Personnel security** (background checks, training, separation of duties, etc., see above).
- **Business continuity, disaster recovery and incident response planning**.
- **Change management**: changes to systems are requested, assessed, approved, tested and documented.
- **Security audits and compliance**: internal and external audits, vulnerability assessments, **penetration tests**; compliance with laws (e.g. GDPR) and standards.
- **Supplier (third-party) security**: contracts and assessments for cloud providers and outsourcers.

### The policy hierarchy

| Level | What it is | Mandatory? | Example |
|---|---|---|---|
| **Policy** | High-level statement of management's intent and goals; approved by senior management; changes rarely | Yes | "All confidential data must be protected against unauthorised disclosure, both at rest and in transit." |
| **Standard** | Specific, mandatory requirements that make the policy measurable (technologies, settings) | Yes | "Laptops must use AES-256 full-disk encryption. Passwords must be at least 12 characters." |
| **Baseline** | Minimum secure configuration for a specific system type | Yes | "Windows 11 baseline: BitLocker on, firewall on, SMBv1 disabled, local admin renamed." |
| **Procedure** | Step-by-step instructions for performing a task | Yes | "How to enable BitLocker on a new laptop: 1. Open Control Panel… 2. …" |
| **Guideline** | Recommendations and best practices; flexible | **No** (advisory) | "Consider using a password manager; passphrases of four random words are easy to remember." |

```mermaid
flowchart TD
    P["Policy: management intent - mandatory"] --> S["Standards: specific requirements - mandatory"]
    S --> B["Baselines: minimum configurations - mandatory"]
    S --> PR["Procedures: step-by-step instructions - mandatory"]
    P -.-> G["Guidelines: recommendations - optional"]
```

Typical **issue-specific policies** under the main policy: acceptable use policy (AUP), password policy, remote work and BYOD policy, e-mail and internet policy, data classification and handling policy, backup policy, clean desk policy, incident response policy.

### ISO/IEC 27001 and related frameworks

- **ISO/IEC 27001** specifies the requirements for an **information security management system (ISMS)**: a systematic, risk-based management approach. Organisations can be **certified** against it by an accredited auditor. Its Annex A lists reference controls; the 2022 edition groups 93 controls into four themes: **organisational, people, physical and technological**.
- **ISO/IEC 27002** gives guidance on implementing those controls. **ISO/IEC 27005** covers information security risk management.
- The ISMS follows the **Plan–Do–Check–Act (PDCA)** cycle of continual improvement: *Plan* (scope, policy, risk assessment, choose controls), *Do* (implement and operate), *Check* (monitor, audit, management review), *Act* (correct and improve).
- Other frameworks: **NIST Cybersecurity Framework** (functions: Govern, Identify, Protect, Detect, Respond, Recover in CSF 2.0), **COBIT** (IT governance), **PCI DSS** (card payments), and the EU **NIS2** directive and **GDPR** as legal requirements.

> [!EXAMPLE] From policy to procedure: remote access
> - **Policy** (signed by the CEO): "Remote access to company systems is permitted only through secure, authenticated and encrypted connections."
> - **Standard**: "Remote access must use the company VPN with MFA (authenticator app or hardware token). Split tunnelling is not allowed. Sessions time out after 30 minutes of inactivity."
> - **Baseline**: "Remote laptops: VPN client version 5.x or later, disk encryption on, EDR agent running, OS patched within 14 days."
> - **Procedure**: "To connect: 1. Start the VPN client. 2. Enter your username and password. 3. Approve the push notification on your phone. 4. If the connection fails, call the service desk at extension 4400."
> - **Guideline**: "When working in public places, consider using a privacy screen filter and sitting with your back to a wall."

> [!WATCH-OUT]
> - **Guidelines are the only optional level.** Policies, standards, baselines and procedures are mandatory.
> - A policy should be **technology-neutral and stable**; put specific technologies and numbers (AES-256, 12 characters) in standards, so the policy does not have to be re-approved by the board every time technology changes.
> - A policy without **management support**, communication, training and enforcement is just paper. The exam often asks *why* senior management must approve the policy: because security needs resources and authority, and management is accountable for risk.
> - ISO/IEC **27001** is the certifiable standard (requirements); **27002** is guidance (code of practice) and cannot be certified against.

## Risk management and quantitative risk analysis

### Definition

**Risk management** is the coordinated process of identifying, assessing and treating risks to an acceptable level, and monitoring them continuously (ISO/IEC 27005, NIST SP 800-30/800-37). The typical cycle:

1. **Context and asset identification**: what are we protecting, and what is it worth?
2. **Threat and vulnerability identification**: what could go wrong, and through which weaknesses?
3. **Risk analysis**: estimate likelihood and impact (qualitatively or quantitatively).
4. **Risk evaluation**: compare with the organisation's **risk appetite** and prioritise.
5. **Risk treatment**: decide what to do with each risk.
6. **Monitoring and review**: risks, threats and assets change, so repeat the cycle.

```mermaid
flowchart LR
    A["Identify assets"] --> B["Identify threats and vulnerabilities"]
    B --> C["Analyse risk: likelihood and impact"]
    C --> D["Evaluate and prioritise"]
    D --> E["Treat: avoid, mitigate, transfer, accept"]
    E --> F["Monitor and review"]
    F --> A
```

### Risk treatment options

| Option | Meaning | Example |
|---|---|---|
| **Avoid** (eliminate) | Stop the activity that causes the risk | Do not store card numbers at all; use a payment provider |
| **Mitigate** (reduce) | Apply controls to lower likelihood or impact | Install a firewall, train staff, encrypt laptops |
| **Transfer** (share) | Shift the financial impact to a third party | Buy cyber insurance; outsource to a provider with contractual liability |
| **Accept** (retain) | Consciously accept the risk, usually because control costs exceed the expected loss; must be documented and approved by management | Accept the risk of a meteor strike; accept minor risks below the appetite threshold |

Whatever remains after treatment is the **residual risk**. Ignoring a risk (never deciding) is not acceptance; acceptance is an informed, documented management decision.

### Qualitative risk analysis

Likelihood and impact are rated on a scale (e.g. 1–5 or low/medium/high) and combined in a **risk matrix (heat map)**. With a 1–5 scale, risk score = likelihood × impact ranges from 1 to 25; for example scores 15–25 might be "high", 8–14 "medium", 1–7 "low" (the thresholds are set by each organisation). Qualitative analysis is fast and works when data is scarce, but it is subjective.

### Quantitative risk analysis

Quantitative analysis puts money values on risk (the classic CISSP formulas):

- **Asset value (AV)**: the value of the asset in money.
- **Exposure factor (EF)**: the percentage of the asset value lost in one incident (0–100%).
- **Single loss expectancy (SLE)**: the expected loss from **one** occurrence.
- **Annualised rate of occurrence (ARO)**: how many times per year the threat is expected to occur (once in 10 years means ARO = 0.1; 4 times a year means ARO = 4).
- **Annualised loss expectancy (ALE)**: the expected loss **per year**.

$$
\text{SLE} = \text{AV} \times \text{EF}
$$

$$
\text{ALE} = \text{SLE} \times \text{ARO}
$$

To decide whether a control is worth buying, compare the reduction in ALE with its yearly cost:

$$
\text{Value of control} = \text{ALE}_{\text{before}} - \text{ALE}_{\text{after}} - \text{annual cost of control}
$$

A positive value means the control is cost-effective. A related rule: never spend more on protecting an asset than the asset (or its expected loss) is worth.

> [!EXAMPLE] ALE for a server room fire
> A server room and its equipment are worth AV = 200,000 EUR. A fire is expected to destroy 40% of it (EF = 0.4). Fire statistics suggest such a fire once every 10 years (ARO = 0.1).
>
> 1. $\text{SLE} = 200\,000 \times 0.4 = 80\,000$ EUR per fire.
> 2. $\text{ALE} = 80\,000 \times 0.1 = 8\,000$ EUR per year.
>
> A gas fire-suppression system costs 3,500 EUR per year (installation spread over its lifetime plus maintenance). With it, a fire would destroy only 10% of the equipment: new EF = 0.1, so SLE = 20,000 EUR and ALE = 2,000 EUR.
>
> 3. $\text{Value} = 8\,000 - 2\,000 - 3\,500 = 2\,500$ EUR per year > 0, so the control is **cost-effective**.
>
> If the system cost 7,000 EUR per year, the value would be $8\,000 - 2\,000 - 7\,000 = -1\,000$ EUR: on purely financial grounds, management might choose **transfer** (insurance) or **acceptance** instead.

> [!EXAMPLE] ALE for laptop theft
> A company has 200 laptops. Each one, including the cost of replacing the hardware and reinstalling software, is worth 1,500 EUR, and a stolen laptop is a total loss (EF = 100%). Four laptops are stolen per year on average (ARO = 4).
>
> - $\text{SLE} = 1\,500 \times 1.0 = 1\,500$ EUR
> - $\text{ALE} = 1\,500 \times 4 = 6\,000$ EUR per year
>
> This calculation ignores the **data** on the laptops. If one stolen unencrypted laptop could cause a 125,000 EUR data-breach loss, that dominates the hardware cost, which is why **full-disk encryption** (which makes a stolen laptop leak nothing) is mandatory in most security standards.

> [!EXAMPLE] Working backwards
> A risk has ALE = 6,250 EUR and SLE = 125,000 EUR. Then $\text{ARO} = \frac{\text{ALE}}{\text{SLE}} = \frac{6\,250}{125\,000} = 0.05$, i.e. once every 20 years. If the asset is worth 500,000 EUR, then $\text{EF} = \frac{\text{SLE}}{\text{AV}} = \frac{125\,000}{500\,000} = 0.25 = 25\%$.

> [!WATCH-OUT]
> - **ARO is a frequency per year**, not a probability capped at 1: a threat occurring 4 times a year has ARO = 4. Once every 20 years is ARO = 0.05, not 20.
> - **EF is a fraction** of the asset value: write 40% as 0.4 in the formula.
> - Do not confuse SLE (one event) with ALE (per year). Control costs must be compared with ALE, using **annual** costs.
> - Quantitative results look precise but depend on estimates (ARO in particular). Many organisations combine qualitative and quantitative methods.
> - **Transferring** risk moves the financial impact, not the responsibility: a company that outsources data processing remains accountable for its customers' data (e.g. under the GDPR).

## Business continuity, disaster recovery and incident response

### Definition

- A **business continuity plan (BCP)** describes how the organisation keeps its **critical business functions** running during and after a disruption. It is business-wide (people, premises, suppliers, communication), not only IT.
- A **disaster recovery plan (DRP)** is the IT-focused part of the BCP: how to **restore systems and data** after a disaster (backup sites, restore procedures, priorities).
- **Incident response (IR)** is the organised approach to handling a security incident (malware outbreak, data breach, intrusion) so as to limit damage, reduce recovery time and cost, and learn from it.

### Business impact analysis and recovery objectives

The BCP starts with a **business impact analysis (BIA)**: identify critical processes, the systems they depend on, and the impact of their unavailability over time. The BIA sets the recovery objectives:

| Metric | Meaning | Drives |
|---|---|---|
| **RTO** (recovery time objective) | The maximum acceptable time to restore a process or system after a disruption | Choice of backup site (hot/warm/cold), redundancy |
| **RPO** (recovery point objective) | The maximum acceptable **data loss**, measured as time back to the last usable copy | Backup frequency, replication |
| **MTD** (maximum tolerable downtime), also MTPD | The absolute longest outage before the organisation suffers unacceptable or irreversible harm; RTO must be shorter than MTD | Priorities of recovery |

```mermaid
flowchart LR
    B["Last backup"] -->|"RPO: data lost"| D["Disaster"]
    D -->|"RTO: downtime"| R["Service restored"]
```

### Incident response process

NIST SP 800-61 defines four phases: **preparation; detection and analysis; containment, eradication and recovery; post-incident activity**. Many organisations use the six-step SANS version shown here.

```mermaid
flowchart LR
    P["1. Preparation"] --> I["2. Identification / detection"]
    I --> C["3. Containment"]
    C --> E["4. Eradication"]
    E --> R["5. Recovery"]
    R --> L["6. Lessons learned"]
    L -.-> P
```

1. **Preparation**: IR policy and plan, a trained **CSIRT** (computer security incident response team), contact lists, tools, logging in place.
2. **Identification (detection and analysis)**: recognise that an incident is happening (IDS alerts, user reports, SIEM), confirm it, assess scope and severity, document everything.
3. **Containment**: stop the spread: isolate infected machines, block attacker IPs, disable compromised accounts. Short-term then long-term containment. Preserve **evidence** (memory images, logs) with a **chain of custody**.
4. **Eradication**: remove the cause: delete malware, close the exploited vulnerability, reset credentials.
5. **Recovery**: restore systems from clean backups, return them to production, monitor closely for reinfection.
6. **Lessons learned (post-incident activity)**: a review meeting, report, improvement of controls and the IR plan. Legal notifications where required (e.g. the GDPR requires notifying the supervisory authority within **72 hours** of becoming aware of a personal data breach, unless it is unlikely to cause risk).

### Testing the plans

Plans must be tested and updated regularly: **checklist review**, **tabletop (walk-through) exercises**, **simulations**, **parallel tests** (recovery systems run alongside production) and **full interruption tests** (production is actually switched to the backup site; the most realistic and most risky).

> [!EXAMPLE] RTO and RPO in practice
> An online shop makes 5,000 EUR revenue per hour. Its database is backed up every night at 02:00. On Tuesday at 14:00 the database server fails; the shop is back online at 20:00, restored from the 02:00 backup.
> - **Actual data loss**: 12 hours of orders (02:00 to 14:00). If the business set RPO = 1 hour, the nightly backup does **not** meet it; it needs hourly (or continuous) log backups or replication.
> - **Actual downtime**: 6 hours, lost revenue about $6 \times 5\,000 = 30\,000$ EUR. If RTO = 2 hours, a **warm** standby with replicated data, or a hot site, is required.

> [!EXAMPLE] Handling a ransomware incident
> Monday 08:10 the service desk receives calls: files on the shared drive have the extension `.locked`.
> - **Identification**: the security analyst confirms ransomware on three workstations and the file server; severity: high.
> - **Containment**: the infected machines are disconnected from the network; the file server's share is set to read-only; the compromised user account is disabled; memory images are taken for forensics.
> - **Eradication**: the initial infection is traced to a phishing e-mail with a macro; the malware is removed, workstations are re-imaged, macros from the internet are blocked by policy.
> - **Recovery**: files are restored from Sunday's offline backup (RPO met: one day of work lost, acceptable for this file share); monitoring is increased for two weeks.
> - **Lessons learned**: additional phishing training, MFA for remote access, faster detection rules. Because personal data may have been stolen, the DPO evaluates the 72-hour GDPR notification.

> [!WATCH-OUT]
> - **BCP vs DRP**: the BCP keeps the **business** running (including manual workarounds, staff, premises); the DRP restores **IT**. DRP is a part of BCP.
> - **RTO is about time to recover (downtime); RPO is about data loss.** A frequent mistake is to swap them. Memory hook: RP**O** = p**O**int in time of the last good data.
> - Do not **eradicate before containing**: if you start cleaning one machine while the malware is still spreading, it reinfects. And do not wipe machines before preserving evidence.
> - An untested plan is a hope, not a plan.

## Cheat sheet

### Core vocabulary

**Asset** (value) ← **vulnerability** (weakness) ← exploited by **threat** (potential harm, via a threat agent; deliberate = **attack**) → **risk** = likelihood × impact → reduced by **controls** → **residual risk**.

**NIST definition**: computer security = protection of an automated information system to preserve the **integrity, availability and confidentiality** of its resources.

### Objectives

| Objective | Meaning | Key controls |
|---|---|---|
| Confidentiality | No unauthorised disclosure | Encryption, access control |
| Integrity | No unauthorised modification | Hashes, MACs, signatures, access control |
| Availability | Timely, reliable access | Redundancy, backups, UPS, DDoS protection |
| Authenticity | Genuine, verifiable | Authentication, certificates |
| Accountability / non-repudiation | Actions traceable, cannot be denied | Audit logs, digital signatures |

Parkerian hexad: confidentiality, possession, integrity, authenticity, availability, utility.

### Controls

- **Type**: administrative (policies, training, procedures), technical (firewall, encryption, MFA), physical (locks, guards, CCTV, UPS).
- **Function**: deterrent, preventive, detective, corrective, recovery, compensating (sometimes directive).
- **Defence in depth**: layers of different controls.

### Threats and countermeasures

| Group | Threats | Countermeasures |
|---|---|---|
| Physical | Flood, fire, earthquake, power failure, overheating, hardware failure, theft | Site selection, fire detection and gas suppression, UPS + generator, HVAC, RAID/redundancy, access control, CCTV, mantraps, disk encryption, off-site backups, hot/warm/cold sites |
| Human | Errors, insiders, social engineering (phishing, spear phishing, whaling, BEC, vishing, smishing, pretexting, baiting, quid pro quo, tailgating, shoulder surfing, dumpster diving) | Awareness training, background checks, NDAs/AUP, least privilege, need to know, separation of duties, job rotation, mandatory vacation, dual control, clean desk, prompt deprovisioning, access reviews |
| Technical | Virus, worm, trojan, ransomware, spyware, rootkit, botnet, logic bomb; DoS/DDoS, sniffing, spoofing, MITM, replay; brute force, dictionary, credential stuffing, spraying, rainbow tables; SQLi, XSS, CSRF, buffer overflow, zero-day, APT | Firewalls (packet filter, stateful, proxy/NGFW, WAF, DMZ), IDS (detect) / IPS (block), antivirus/EDR, patching, hardening, encryption (AES, RSA, TLS, VPN), hashing and salting, MFA, access control models, 3-2-1 backups, logging/SIEM, segmentation, parameterised queries, output encoding |

**Malware**: virus = host + user action; worm = self-propagating over the network; trojan = disguised, does not replicate; rootkit = hides; bot = remote-controlled; ransomware = encrypts for ransom.

**Authentication factors**: know, have, are. MFA = two or more **different** categories.

**Access control**: DAC (owner decides), MAC (labels and clearances, system decides), RBAC (roles), ABAC (attributes), rule-based (global rules).

### Administrative control

- **Policy hierarchy**: policy (intent, mandatory) → standards (specific, mandatory) → baselines (minimum configurations) → procedures (step by step) ; guidelines are **optional**.
- **ISO/IEC 27001**: certifiable ISMS requirements, PDCA, Annex A controls (organisational, people, physical, technological); 27002 = guidance; 27005 = risk management.
- **Risk treatment**: avoid, mitigate, transfer, accept. Residual risk remains.

### Formulas

$$
\text{Risk} = \text{Likelihood} \times \text{Impact}
$$

$$
\text{SLE} = \text{AV} \times \text{EF}, \qquad \text{ALE} = \text{SLE} \times \text{ARO}
$$

$$
\text{Value of control} = \text{ALE}_{\text{before}} - \text{ALE}_{\text{after}} - \text{annual cost}
$$

$$
\text{password combinations} = N^L, \qquad \text{brute-force time} = \frac{N^L}{\text{guesses per second}}
$$

### Continuity and incidents

- **BIA** → RTO (max downtime), RPO (max data loss), MTD (absolute limit; RTO < MTD).
- **Sites**: hot (minutes–hours, most expensive), warm (hours–days), cold (days–weeks, cheapest).
- **BCP** (business) ⊃ **DRP** (IT).
- **Incident response** (SANS): preparation, identification, containment, eradication, recovery, lessons learned. NIST SP 800-61: preparation; detection and analysis; containment, eradication and recovery; post-incident activity.
- **3-2-1 backups**: 3 copies, 2 media, 1 off-site.

## How it's asked in the exam

The exam is a university final: you will be asked to **define**, **explain**, **classify**, **compare** and sometimes **calculate**. Typical questions:

1. *"Define computer security and explain the main security objectives."* Give the NIST definition, then CIA with one example of a violation and one control each; add authenticity and accountability/non-repudiation.
2. *"Explain the terms asset, threat, vulnerability, risk and control, and how they relate."* Use the chain (or the diagram) and one running example (the web shop).
3. *"What physical threats endanger an information system, and how can they be countered?"* Group them (natural, infrastructure, human-caused), give 2–3 countermeasures each; mention UPS vs generator and hot/warm/cold sites.
4. *"What is social engineering? Give examples and countermeasures."* Define it, describe 4–5 techniques with one-line examples, then list training, verification procedures, separation of duties and MFA.
5. *"Describe the main types of malware."* At least virus, worm, trojan, ransomware, spyware, rootkit, botnet, with the virus–worm–trojan distinction made explicit.
6. *"Describe technical countermeasures."* Firewalls (types, DMZ), IDS vs IPS, antivirus, patching, encryption, MFA, access control models, backups, logging.
7. *"What is administrative control? Describe the elements of a security policy framework."* Define administrative controls, give the policy hierarchy with an example per level, then risk management, personnel security, BCP/DRP, incident response, audits, ISO/IEC 27001.
8. *"Classify the following controls by type and function."* A list like the one in the controls section.
9. *Small calculations*: SLE, ALE, ARO or EF from the others; whether a control is cost-effective; brute-force search space.

### How to structure an answer

1. **Definition** in one or two sentences, in textbook form (cite NIST or ISO if you can).
2. **Classification**: the groups (objectives, threat groups, control types/functions).
3. **Explanation** of each element with a one-line example.
4. **Countermeasures** matched to the threats.
5. **Management view**: risk-based selection of controls, policies, defence in depth.

> [!EXAM-TIP]
> When a question lists threats, answer in a **three-column table: threat → objective violated → countermeasure (with its type)**. It shows that you understand the whole chain and it is quick to write. For example: *phishing → confidentiality → awareness training (administrative, preventive) + MFA (technical, preventive)*.

> [!EXAM-TIP]
> For ALE questions, always **write the formulas first** ($\text{SLE} = \text{AV} \times \text{EF}$, $\text{ALE} = \text{SLE} \times \text{ARO}$), then substitute with units, and finish with a sentence that interprets the result ("the control saves 2,500 EUR per year, so it is worth implementing"). Convert "once every $n$ years" to $\text{ARO} = 1/n$.

> [!EXAMPLE] A model answer outline: "Administrative control"
> - **Definition**: management-level policies, procedures and activities that direct the protection of information; they decide which technical and physical controls are used.
> - **Security policy framework**: policy (approved by top management, e.g. "confidential data must be encrypted"), standards ("AES-256 on laptops"), baselines, procedures (how to enable encryption), guidelines (optional advice).
> - **Risk management**: identify assets, threats, vulnerabilities; analyse (qualitative matrix or SLE/ALE); treat (avoid, mitigate, transfer, accept); monitor.
> - **Personnel security**: background checks, awareness training, least privilege, separation of duties, job rotation, mandatory vacation, deprovisioning.
> - **Continuity**: BIA, RTO/RPO, BCP and DRP, backup sites; **incident response** (six steps).
> - **Assurance**: audits, penetration tests, compliance (GDPR), ISO/IEC 27001 ISMS with PDCA.

## Summary

- **Computer security** (NIST) is the protection of an information system so that the **confidentiality, integrity and availability** of its resources are preserved. Additional objectives are **authenticity** and **accountability / non-repudiation**; the Parkerian hexad adds possession and utility.
- **Assets** have **vulnerabilities**; **threats** (carried out by threat agents, deliberately as **attacks**) exploit them; **risk** = likelihood × impact; **controls** reduce risk to an acceptable **residual risk**.
- Controls are classified by **type** (administrative, technical, physical) and **function** (deterrent, preventive, detective, corrective, recovery, compensating), and layered as **defence in depth**.
- **Physical threats** (natural disasters, fire, power, environment, hardware failure, theft) are countered by site selection, fire suppression, UPS and generators, HVAC, redundancy, physical access control, encryption and **hot / warm / cold** backup sites.
- **Human threats** (errors, insiders, social engineering such as phishing, pretexting, baiting and tailgating) are countered by background checks, awareness training, **least privilege**, **separation of duties**, **job rotation**, **mandatory vacation**, dual control and prompt deprovisioning.
- **Technical threats**: malware (virus needs a host and user action, worm self-propagates, trojan is disguised, plus ransomware, spyware, rootkits, botnets), DoS/DDoS, sniffing, spoofing, MITM, password attacks, SQL injection, XSS, buffer overflows and zero-days. Countermeasures: firewalls and DMZ, **IDS (detect) / IPS (block)**, antivirus/EDR, patching and hardening, encryption, salted hashing, **MFA** (different factor categories), **DAC / MAC / RBAC**, **3-2-1 backups** and logging.
- **Administrative control** is the management layer: **policy → standards → baselines → procedures** (mandatory) and **guidelines** (optional); risk management with **avoid, mitigate, transfer, accept**; personnel security; change management; audits; **ISO/IEC 27001** ISMS with PDCA.
- **Quantitative risk**: $\text{SLE} = \text{AV} \times \text{EF}$, $\text{ALE} = \text{SLE} \times \text{ARO}$; a control is worth it when the ALE reduction exceeds its annual cost.
- **BCP** keeps the business running, **DRP** restores IT; **RTO** limits downtime, **RPO** limits data loss. **Incident response**: preparation, identification, containment, eradication, recovery, lessons learned.
