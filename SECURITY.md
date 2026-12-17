# Security reports

Report suspected vulnerabilities privately to the maintainer at the contact address in the core package manifest. Include affected versions, platform, a minimal reproduction using invented values and the impact. Never attach keys, session tokens, real payment details or identifying health information.

Moksha UI handles presentation and input. Applications must repeat validation and authorization on their server, verify payment outcomes independently and handle identity checks. Demo callbacks and format validators cannot establish ownership, identity or settlement.
