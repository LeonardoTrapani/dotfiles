export default {
  async fetch(request, env) {
    const email = request.headers.get("cf-access-authenticated-user-email");
    return new Response(`Admin, signed in as ${email}`);
  },
};
