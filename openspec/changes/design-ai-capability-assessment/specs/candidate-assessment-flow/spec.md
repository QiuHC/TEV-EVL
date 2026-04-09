## ADDED Requirements

### Requirement: Candidate assessment SHALL use a step-by-step questionnaire flow
The system SHALL present the candidate assessment as a single-question wizard rather than a long form or dense multi-question page.

#### Scenario: Candidate starts the questionnaire
- **WHEN** a candidate opens the assessment
- **THEN** the system shows one question at a time with the current position in the 32-question flow

### Requirement: Candidate assessment SHALL contain 32 scored single-choice questions
The system SHALL provide 32 scored questions, each with 4 single-choice options, as the primary assessment flow.

#### Scenario: Candidate answers a scored question
- **WHEN** a candidate selects an option on a scored question
- **THEN** the system records exactly one selected option for that question

### Requirement: Candidate assessment SHALL use Chinese copy throughout the candidate experience
The system SHALL default to Chinese for candidate-facing titles, questions, option text, progress indicators, and completion messages.

#### Scenario: Candidate views the assessment UI
- **WHEN** the assessment renders candidate-facing content
- **THEN** all visible instructional and interaction copy appears in Chinese

### Requirement: Candidate assessment SHALL use cross-role work scenarios
The system SHALL use general work scenarios that do not require automotive after-sales domain knowledge in order to preserve fairness across varied candidate backgrounds.

#### Scenario: Candidate reads a question scenario
- **WHEN** a candidate views a scenario question
- **THEN** the question can be understood without prior automotive after-sales experience

### Requirement: Candidate assessment SHALL include AI foundational literacy questions within cognition scoring
The system SHALL include scored cognition questions that measure the candidate's foundational understanding of mainstream AI tools, model families, and agentic workflow concepts such as Codex, Gemini, skills, and AGENTS.md.

#### Scenario: Candidate reaches cognition questions
- **WHEN** the candidate answers cognition-dimension questions
- **THEN** the questionnaire includes items that assess baseline understanding of mainstream AI concepts and tool categories without requiring deep technical specialization

### Requirement: Candidate assessment SHALL show progress and pacing cues
The system SHALL show total progress, current question position, current dimension or stage, and remaining time guidance to reduce fatigue across 32 questions.

#### Scenario: Candidate proceeds through the questionnaire
- **WHEN** the candidate is in progress
- **THEN** the interface shows progress indicators that communicate how much of the questionnaire is complete and what remains

### Requirement: Candidate assessment SHALL support stage transitions by dimension
The system SHALL organize the 32 questions into four 8-question stages aligned with the four dimensions and provide a brief transition between stages.

#### Scenario: Candidate completes the first 8 questions
- **WHEN** the candidate finishes a dimension stage
- **THEN** the system shows a short transition before moving into the next stage
