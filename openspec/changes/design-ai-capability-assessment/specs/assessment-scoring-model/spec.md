## ADDED Requirements

### Requirement: Assessment scoring SHALL map questions to the four evaluation dimensions
The system SHALL score candidate responses against the four dimensions of interest, cognition, application, and creation.

#### Scenario: Candidate completes the questionnaire
- **WHEN** all 32 scored questions are answered
- **THEN** the system produces a score for each of the four dimensions

### Requirement: Cognition scoring SHALL include foundational AI literacy
The cognition dimension SHALL include baseline understanding of mainstream AI tools, model families, and agentic workflow concepts in addition to verification and boundary awareness.

#### Scenario: Candidate completes cognition-related questions
- **WHEN** cognition questions are scored
- **THEN** the resulting cognition score reflects both foundational AI literacy and boundary-awareness performance

### Requirement: Assessment scoring SHALL use a four-level option scale per question
Each scored question SHALL map its four options to an ordered maturity score from lower to higher quality rather than treating all options as equally valid.

#### Scenario: Candidate chooses an option
- **WHEN** the candidate selects one of the four options for a question
- **THEN** the system converts that option into the question's defined score contribution

### Requirement: Assessment scoring SHALL support weighted dimension mapping
The scoring model SHALL support assigning a question to a primary dimension and, when needed, a secondary dimension so that the questionnaire can reflect more realistic behavior patterns.

#### Scenario: A question reflects multiple competencies
- **WHEN** a question is configured with both primary and secondary dimension weights
- **THEN** the system distributes score contribution according to the configured mapping

### Requirement: Assessment scoring SHALL produce a five-level maturity classification
The system SHALL convert questionnaire performance into one of five maturity levels: AI观察者, AI尝试者, AI使用者, AI协作者, AI原住民.

#### Scenario: Candidate has completed all scored questions
- **WHEN** the final weighted scores are available
- **THEN** the system assigns exactly one maturity classification

### Requirement: Assessment scoring SHALL consider weak dimensions before assigning a high level
The system SHALL prevent high maturity classifications when one or more critical dimensions remain significantly underdeveloped.

#### Scenario: Candidate has a high average but a major weak dimension
- **WHEN** the candidate's overall score is high but cognition or application falls below the configured threshold
- **THEN** the system lowers or constrains the final maturity classification

### Requirement: Assessment scoring SHALL use critical-risk questions
The scoring model SHALL designate a subset of questions as critical-risk questions that detect behaviors such as blind trust in AI outputs, lack of verification, or failure to hand off to humans in high-risk contexts.

#### Scenario: Candidate performs poorly on critical-risk questions
- **WHEN** the candidate misses configured critical-risk questions
- **THEN** the system adds risk markers and may reduce the final maturity outcome even if the overall score is moderate or high

### Requirement: Assessment scoring SHALL support admin confidence signals
The system SHALL produce a confidence indicator that reflects how stable and trustworthy the questionnaire result appears for administrator review.

#### Scenario: Candidate completes a consistent response pattern
- **WHEN** the response pattern meets the configured consistency expectations
- **THEN** the system outputs a higher confidence indicator for the administrator report
