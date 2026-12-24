import { stringify } from "tiny-csv";

export const report = (rows) => stringify(rows);
