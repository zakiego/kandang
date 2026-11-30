import pandas as pd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

df = pd.read_csv("/work/in/sales.csv")
by_month = df.pivot_table(index="month", columns="region", values="revenue", aggfunc="sum")

ax = by_month.plot(kind="bar", figsize=(8, 4.5))
ax.set_title("Revenue by region (made-up data)")
ax.set_xlabel("Month")
ax.set_ylabel("Revenue (USD)")
plt.tight_layout()
plt.savefig("/work/out/revenue.png", dpi=150)

by_month.to_csv("/work/out/summary.csv")
print(len(df), "rows")
print(by_month.sum().to_string())
