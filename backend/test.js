import dns from "dns";

dns.resolveSrv(
  "_mongodb._tcp.locallink.gnriut9.mongodb.net",
  (err, records) => {
    console.log("Error:", err);
    console.log("Records:", records);
  }
);
