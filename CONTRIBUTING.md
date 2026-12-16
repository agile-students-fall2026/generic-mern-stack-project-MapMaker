# Guide to Contributing
## Team Norms

For communication use the MapMaker channel in Discord. Please respond to all messages within 24 hours unless the group is notified beforehand of an absence.

Standups are held on Tuesday, Thursday and Sunday at 12:15 PM or 9 PM depending on availability. Team members are required to attend all standup meetings on Google Meet (or post an asynchronous standup in Discord if we can't all meet) unless they notify the group of an absence beforehand. At standup each member says what they did, what's next, and what's blocking them.

The Scrum Master posts the standup updates to the course admins on the MapMaker channel.

If you're stuck on something for more than a day, say so at standup or in the channel.

If we disagree, we talk it out at standup or on Discord, and if that doesn't settle it we vote and go with the majority.

If someone keeps missing standups or tasks, we talk to them first, then tell the course admins.

Never commit passwords, API keys or `.env` files.

### Roles
Roles rotate every sprint (Sprint 0 had no roles) and everyone is a developer every sprint.

| Sprint | Scrum Master | Product Owner |
|---|---|---|
| Sprint 1 | Bhavya | Georgi |
| Sprint 2 | Vincent | Bhavya |
| Sprint 3 | Georgi | Sean |
| Sprint 4 | Sean | Vincent |

## Git Workflow
[Mapmaker](https://github.com/agile-students-fall2026/generic-mern-stack-project-MapMaker)

 Install Git and clone the github repo above to local computer. Create a feature branch with a description of what task it is tied to. Work in the local repo and frequently push code to prevent merging issues. Use single line commit messages. Before approval to master branch, open a pull request to master. Have one other team member review the request and merge the pull request to master before deleting the feature branch.


## Contribution Rules
Each task in a sprint backlog will have a member assigned to it. Each member is responsible for communicating what they have done and what they are working on during each daily standup. They will also be responsible for communicating any delays or spikes that are impeding them from accomplishing a task.
## Local Environment Setup
Apps required:

Git

NodeJS

VSCode

MongoDB Atlas (the database address goes in `back-end/.env`)

To get started, clone the repo, run `npm install` in `back-end` and `front-end`, then copy `back-end/.env.example` to `back-end/.env` and fill in the values from the team channel.

## Setup and Testing

See the Setup and Testing section in the README.
