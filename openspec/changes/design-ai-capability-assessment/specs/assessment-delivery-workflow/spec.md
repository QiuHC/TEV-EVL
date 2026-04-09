## ADDED Requirements

### Requirement: Assessment workflow SHALL support pre-interview delivery
The system SHALL support a business flow in which an administrator creates a temporary questionnaire link before the interview and later reviews the candidate's completed report in the protected admin area.

#### Scenario: Candidate enters the pre-interview assessment stage
- **WHEN** the recruiting process marks a candidate for AI capability assessment
- **THEN** the system supports creating an assessment instance tied to that candidate

### Requirement: Assessment workflow SHALL generate a candidate-specific access path
The system SHALL generate a candidate-specific questionnaire access path so that the recruiting team can send the assessment to a specific candidate.

#### Scenario: Recruiter prepares to send an assessment
- **WHEN** a recruiter or coordinator creates an assessment instance
- **THEN** the system provides a questionnaire link or equivalent access method tied to that candidate instance

### Requirement: Assessment workflow SHALL support manual sending in the first release
The first release SHALL support a workflow where the administrator manually sends the questionnaire link through existing communication channels without requiring Feishu, email automation, or ATS integration.

#### Scenario: Recruiter sends the questionnaire
- **WHEN** the candidate-specific link is created
- **THEN** the administrator can copy and send the link through their existing communication tools

### Requirement: Assessment workflow SHALL protect internal administration with a single admin account
The system SHALL require administrator login before users can create candidate assessments or view internal reports.

#### Scenario: Admin opens the candidate management page
- **WHEN** an unauthenticated user opens `/admin/candidates`
- **THEN** the system redirects the user to the admin login page

#### Scenario: Admin creates a candidate assessment
- **WHEN** an authenticated administrator submits candidate name and optional email
- **THEN** the system creates an assessment instance and returns a temporary candidate questionnaire link

### Requirement: Candidate questionnaire links SHALL be temporary
The system SHALL assign an expiry time to candidate questionnaire links so public links do not remain indefinitely usable.

#### Scenario: Candidate opens an expired link
- **WHEN** the candidate opens an assessment link after its expiry time and before completion
- **THEN** the system shows that the link has expired and prevents starting or submitting the questionnaire

### Requirement: Assessment workflow SHALL track completion status
The system SHALL track whether the candidate has not started, is in progress, or has completed the questionnaire.

#### Scenario: Candidate submits the last question
- **WHEN** the candidate completes the questionnaire
- **THEN** the assessment instance status changes to completed

### Requirement: Assessment workflow SHALL make completed results available internally
The system SHALL provide an internal result access path so that the administrator can open the candidate's completed result page.

#### Scenario: Administrator reviews a completed assessment
- **WHEN** the candidate's assessment is completed
- **THEN** the administrator can access the result through the protected admin list or report link

### Requirement: Assessment workflow SHALL use PostgreSQL-compatible persistence
The MVP SHALL store candidate records, assessment instances, responses, and results in a PostgreSQL-compatible database so the workflow can support deployment beyond a single local machine.

#### Scenario: Developer runs the MVP locally
- **WHEN** a developer starts the local database from project configuration
- **THEN** the system can run Prisma migrations and seed data against a local PostgreSQL database

#### Scenario: Application is deployed for administrators
- **WHEN** the app runs outside the developer's machine
- **THEN** it can use the same Prisma schema against a managed PostgreSQL connection string
