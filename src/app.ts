import readline from "node:readline";

interface Bill {
  checkAmount: number;
  tipPercentage: number;
  tipAmount: number;
  totalBill: number;
  hasSplit?: boolean;
  splitCount?: number;
  splitBill?: number;
}

const conversationSequence = [
  "What is the total amount on the check? (e.g., 50.00)",
  "What percentage would you like to add for the tip? (e.g., 15 for 15%)",
  "Will you be splitting the check? (yes/no)",
  "Okay, splitting it... How many people are sharing the bill?",
];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = async (
  question: string,
  handleInputFn: CallableFunction,
): Promise<{}> => {
  let result: {};
  return new Promise((resolve) => {
    rl.question(question, (input) => {
      try {
        result = handleInputFn(input);
      } catch (error) {
        console.error("Oops. You must have made a typo. Please try again.");
        result = ask(question, handleInputFn);
      } finally {
        resolve(result);
      }
    });
  });
};

const handleCheckInput = (s: string) => {
  const bill = Math.floor(parseFloat(s) * 100) / 100;
  if (!bill || !(bill > 0)) throw new TypeError("ooops not a valid bill");

  return { checkAmount: bill };
};

const handleTipPercentageInput = (s: string) => {
  const percentage = parseInt(s);
  if (!percentage || !(percentage >= 0))
    throw new TypeError("ooops not a valid percentage");

  return { tipPercentage: percentage };
};

const handleSplitDecisionInput = (s: string) => {
  const decisions = ["yes", "no", "y", "n"];
  if (!decisions.includes(s)) throw new TypeError("ooops not a valid decision");

  return { hasSplit: s === "yes" || s === "n" ? true : false };
};

const handlePeopleCountInput = (s: string) => {
  const count = parseInt(s);
  if (!count || !(count >= 0)) throw new TypeError("ooops not a valid count");
  return { splitCount: count };
};

const formatCustomerBill = (customerBill: Bill): string => {
  const {
    checkAmount,
    tipPercentage,
    tipAmount,
    totalBill,
    hasSplit,
    splitCount,
    splitBill,
  } = customerBill;

  const optional = `Divide among people: ${hasSplit ? "yes" : "no"}
Split between how many people: ${splitCount}
Each person pays: $${splitBill?.toFixed(2)}`;

  return `--- Tip Calculation Summary ---
Check Amount: $${checkAmount.toFixed(2)}
Tip Percentage: ${tipPercentage}%
Tip Amount: $${tipAmount.toFixed(2)}
Total Bill: $${totalBill.toFixed(2)}
${hasSplit ? optional + "\n" : ""}-----------------------------`;
};

async function main() {
  let newCustomerBill: Bill = {};
  const handlerFunctions: CallableFunction[] = [];
  handlerFunctions.push(
    handleCheckInput,
    handleTipPercentageInput,
    handleSplitDecisionInput,
    handlePeopleCountInput,
  );

  for (const [i, question] of conversationSequence.entries()) {
    if (typeof question !== "string") break;
    if (typeof handlerFunctions[i] === "undefined") break;

    const result = await ask(question, handlerFunctions[i]);
    const [[key, value]] = Object.entries(result);
    newCustomerBill = { ...newCustomerBill, ...result };

    if (key === "hasSplit" && !value) break;
  }

  const { checkAmount, tipPercentage, splitCount } = newCustomerBill;
  newCustomerBill.tipAmount = (checkAmount * tipPercentage) / 100;
  newCustomerBill.totalBill = (checkAmount * (100 + tipPercentage)) / 100;

  if (splitCount)
    newCustomerBill.splitBill = newCustomerBill.totalBill / splitCount;
  console.log("Thanks for visiting! Here is your summary.");
  console.log(formatCustomerBill(newCustomerBill));

  rl.close();
}

main();
