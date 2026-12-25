export const article = ({ title, body }) => ({ title, body, slug: title.toLowerCase().replaceAll(" ", "-") });
