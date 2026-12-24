export const getRun = (db) => async (req) => {
  const run = await db.runs.get(req.params.id);
  if (!can(req.user, "view", run.workflow)) return { status: 403 };
  // The run page shows every step: "Waiting for Paola to approve the expense".
  return { status: 200, body: { ...run, waitpoint: run.waitpoint } };
};

export const completeWaitpoint = (db) => async (req) => {
  const waitpoint = await db.waitpoints.byToken(req.params.token);
  if (!waitpoint) return { status: 404 };
  await db.waitpoints.complete(waitpoint.id, req.body); // { approved: true }
  return { status: 204 };
};

const can = (user, action, workflow) => workflow.grants.some((g) => g.user === user.id && g.actions.includes(action));
