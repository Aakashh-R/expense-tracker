import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getExpense } from "../api/expenses";
import ExpenseForm from "../components/ExpenseForm";
import { Card, Loading, Notice, PageHeading } from "../components/ui";
import { errorMessage } from "../utils/format";

export default function ExpenseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    getExpense(id).then(({ data }) => { if (active) setExpense(data.data); })
      .catch((requestError) => { if (active) setError(errorMessage(requestError, "Could not load this expense.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <Loading label="Loading expense…" />;
  return (
    <>
      <PageHeading eyebrow={id ? "Edit record" : "New record"} title={id ? "Update expense" : "Add an expense"} description={id ? "Make changes to this transaction." : "Record a transaction and keep your finances up to date."} />
      {error ? <Notice>{error}</Notice> : (
        <Card className="max-w-3xl">
          {expense || !id ? <ExpenseForm initialValues={expense} expenseId={id} submitLabel={id ? "Save changes" : "Save expense"} onSaved={() => navigate("/expenses", { state: { notice: id ? "Expense updated." : "Expense added." } })} /> : null}
        </Card>
      )}
    </>
  );
}
