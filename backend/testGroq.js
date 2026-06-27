require("dotenv").config();

const { analyzeLead } = require("./services/groqService");

async function test() {

  const result = await analyzeLead({
    name: "Ramesh Kumar",
    company: "Infosys",
    industry: "IT",
    budget: 100000,
    status: "Contacted",
    notes: "Interested in Enterprise CRM"
  });

  console.log(result);
}

test();