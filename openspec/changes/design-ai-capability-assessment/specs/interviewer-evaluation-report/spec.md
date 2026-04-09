## ADDED Requirements

### Requirement: Admin report SHALL prioritize hiring judgment over narrative interpretation
The administrator-facing results page SHALL present a concise hiring-oriented judgment summary before any supporting dimension details.

#### Scenario: Administrator opens a completed result
- **WHEN** the report loads
- **THEN** the first visible section states the recommended judgment orientation for the candidate

### Requirement: Admin report SHALL display maturity level and confidence
The administrator-facing report SHALL show the candidate's five-level maturity classification and a confidence signal near the top of the page.

#### Scenario: Administrator reviews the summary section
- **WHEN** the administrator views the report header
- **THEN** the report shows both maturity level and confidence in the summary area

### Requirement: Admin report SHALL summarize the four dimensions without long-form essays
The administrator-facing report SHALL show the four dimension results in a concise, scannable format and SHALL NOT rely on long narrative interpretation paragraphs as the primary reading experience.

#### Scenario: Administrator reviews the dimension section
- **WHEN** the administrator reaches the dimension summary area
- **THEN** the report presents the four dimension outcomes as compact cards or equivalent concise summaries

### Requirement: Admin report SHALL provide follow-up interview prompts
The system SHALL generate follow-up prompts that help the administrator or later interviewer verify whether the candidate has real AI usage depth, validation habits, and collaboration maturity.

#### Scenario: Administrator prepares the interview follow-up
- **WHEN** the administrator views a completed result
- **THEN** the report includes actionable follow-up questions tied to the candidate's assessment pattern

### Requirement: Admin report SHALL highlight risk markers
The system SHALL surface risk markers such as overreliance on concepts, weak verification habits, or evidence gaps when the scoring model detects them.

#### Scenario: Candidate triggers one or more risk conditions
- **WHEN** the scoring model flags a risk pattern
- **THEN** the report displays the related risk markers in a visible risk section

### Requirement: Admin report SHALL use Chinese copy throughout the report experience
The administrator-facing report SHALL default to Chinese labels, summaries, prompts, and risk descriptions.

#### Scenario: Administrator views the report UI
- **WHEN** the report renders administrator-facing content
- **THEN** all visible report copy appears in Chinese
