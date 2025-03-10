# Planop

## Description
This project is a comprehensive web application built using Angular 18. It focuses on managing human capital, and related operations for operators and supervisors.

## Features
- **Dashboard:** Provides a comprehensive view of all activities upon login.
- **Human Capital Management:** Manage operator agents, track their statuses, and download related reports.
- **Organizational Structure:** Define sectors, manage hierarchical lines, and forecast staffing needs.
- **Motivated HR-Op Operations:** Manage operator recruitments, promotions, and departures.
- **Supervision Reference:** Set trigger indicators and supervision profiles, manage SLA objectives.
- **Needs Supervision:** Display alerts, track staffing operations, analyze gaps, and SLA reports.
- **Needs Processing:** Visualize needs, assign tasks, track and process needs, and manage notifications.

## Technologies Used
- **Frontend:** Angular 18
- **Styling:** SCSS, Bootstrap

## Setup Instructions

### Prerequisites
- Node.js and pnpm installed

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-repository.git
   cd your-repository


2. **Install Angular dependencies:**
   ```bash
    cd planif-operateur
    pnpm 

3. **Run the development server:**
   ```bash
    cd planif-operateur
    pnpm run start:dev

## Commit Message Guidelines

We follow the **Conventional Commits** specification for our commit messages. This helps in automating the release process and generating changelogs. 
The commit message format is structured as follows:

- **`<type>`**: Describes the type of change.
- **`<scope>`**: Describes the section of the code affected (optional).
- **`<description>`**: A short, imperative description of the change.

### Commit Types

- **feat**: A new feature.
- **fix**: A bug fix.
- **docs**: Documentation only changes.
- **style**: Code style changes (formatting, missing semi-colons, etc.) with no code logic impact.
- **refactor**: Code changes that neither fix a bug nor add a feature.
- **perf**: Code changes that improve performance.
- **test**: Adding or fixing tests.
- **build**: Changes that affect the build system or external dependencies (e.g., gulp, webpack, npm).
- **ci**: Changes to our CI configuration files and scripts.
- **chore**: Other changes that don't modify `src` or `test` files.
- **revert**: Reverts a previous commie

### Commit Message Examples

- **feat(user)**: add password reset functionality
- **fix(api)**: resolve timeout issue in authentication
- **docs**: add API usage examples in the readme
- **chore(deps)**: update angular to v18


### Rules

1. The **description** should be short (ideally under 50 characters).
2. Do **not** end the description with a period.
3. Use the **imperative mood** in the description (e.g., "fix bug", not "fixed bug").
4. Ensure commit messages are clear and explicit about the changes made.
