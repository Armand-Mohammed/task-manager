# CI/CD Workflow

## What runs in GitHub Actions
The repository includes a GitHub Actions workflow at `.github/workflows/ci.yml`.

It runs on:
- every push
- every pull request targeting `main`

The workflow currently verifies:
- backend restore, build, and API tests
- frontend dependency install, lint, and production build

This keeps the hosted validation close to the same commands we already use locally before pushing a branch.

## Why the earlier PR flow was unreliable
The empty PR problem came from workflow ordering, not from GitHub itself.

Creating a remote branch before the feature commit has actually reached `origin` can leave GitHub comparing a branch tip that still matches `main`. In practice, that means:
- the branch exists
- the local commit exists
- the PR page still shows no diff because the remote branch is behind local `HEAD`

The fix is procedural:
1. commit the feature work
2. push the branch
3. confirm `origin/<branch>` matches local `HEAD`
4. create the PR only after the push is confirmed

## Recommended publish flow
From the repo root:

```powershell
git status --short --branch
git add <feature-scoped files>
git commit -m "Your focused commit message"
git push -u origin <branch-name>
git rev-parse HEAD
git rev-parse origin/<branch-name>
gh pr create --base main --head <branch-name> --fill
```

If the two `rev-parse` values do not match, do not create the PR yet. Push again first.

## Reviewer-friendly gate
Before pushing any branch intended for merge, continue using the local merge gate:

```powershell
& "$env:USERPROFILE\.dotnet\dotnet.exe" build backend\src\TaskManager.Api\TaskManager.Api.csproj -v minimal
& "$env:USERPROFILE\.dotnet\dotnet.exe" test backend\tests\TaskManager.Api.Tests\TaskManager.Api.Tests.csproj -v minimal
cd frontend
npm run lint
npm run build
```

Add runtime checks like `docker compose up --build -d` and `npm run test:e2e` whenever the reviewer path or browser flow has changed.
