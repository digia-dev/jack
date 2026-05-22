interface TokenBalanceProps {
  /** Raw token count */
  value: number;
  /** Tokens per "unit" for estimate calculation. Default: 600 (≈ avg CS reply) */
  tokensPerUnit?: number;
  /** Label for the estimate unit. Default: "balasan CS" */
  unitLabel?: string;
}

/**
 * Displays a token balance with tabular numerals and a human-readable estimate.
 * 
 * Example: 1,020,000 tokens → "≈ 1.700 balasan CS"
 * 
 * RULES:
 * - Always uses `font-feature-settings: "tnum"` (enforced via CSS class)
 * - Purple color is ONLY for Pro badge, NOT for balance value
 * - Estimate uses label-tertiary opacity
 */
export function TokenBalance({
  value,
  tokensPerUnit = 600,
  unitLabel = "balasan CS",
}: TokenBalanceProps) {
  const formatted = value.toLocaleString("id-ID");
  const estimate = Math.round(value / tokensPerUnit);
  const estimateFormatted = estimate.toLocaleString("id-ID");

  return (
    <div className="token-balance">
      <span className="token-balance__value">{formatted}</span>
      <span className="token-balance__estimate">
        ≈ {estimateFormatted} {unitLabel}
      </span>
    </div>
  );
}
