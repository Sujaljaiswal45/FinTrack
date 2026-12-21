
function SummaryCard({ title, amount, icon: Icon, iconClass }) {
  return (
    <div className="summary-card">
      <div className={`card-icon ${iconClass}`}>
        <Icon size={22} />
      </div>

      <p>{title}</p>
      <h2>₹{Number(amount).toLocaleString("en-IN")}</h2>
    </div>
  );
}

export default SummaryCard;
