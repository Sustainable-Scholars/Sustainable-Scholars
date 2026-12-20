# Post rule check

`python3 -I tools/post-check/check_posts.py posts.json` checks every planned post against the hard content rules (headline length, dashes, 5 hashtags, @ handles above hashtags, TikTok caption without a comment CTA, banned robotic wording, no repeat opener in a batch).

Exit 0 means every post passes. Exit 2 means a rule failed and the reasons are on stderr, so a Claude Code Stop hook or a scheduled run can keep working until it passes. `examples.json` holds one passing and one failing post.

Rules change: when Cameron replaces a rule, change the check here in the same commit as the rulebook.
