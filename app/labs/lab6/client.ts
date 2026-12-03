import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
export const fetchDbStatus = async () =>
  (await axios.get(`${HTTP_SERVER}/api/dbstatus`)).data;
