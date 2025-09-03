import seaborn as sns
import pandas as pd
import json

# Load the tips dataset
tips = sns.load_dataset("tips")

# Calculate tip percentage
tips["tip_pct"] = tips["tip"] / tips["total_bill"] * 100

# Create the data structure for D3
# Group by meaningful categories to avoid too many bubbles
tips_data = []

# Option 1: Individual records (might be too many points)
for idx, row in tips.iterrows():
    tips_data.append({
        "name": f"Table {idx+1}",
        "category": f"{row['day']} - {row['time']}",
        "magnitude": float(row['total_bill']),
        "percentage": float(row['tip_pct'] / 100),  # Convert to 0-1 scale
        "description": f"Party of {row['size']}, {'Smoker' if row['smoker'] == 'Yes' else 'Non-smoker'}"
    })

# Save individual records
with open('data/tips_individual.json', 'w') as f:
    json.dump(tips_data, f, indent=2)

# Option 2: Aggregated by categories for clearer visualization
# Group by day and time
grouped_data = []
for (day, time), group in tips.groupby(['day', 'time']):
    grouped_data.append({
        "name": f"{day} {time}",
        "category": time,
        "magnitude": float(group['total_bill'].sum()),
        "percentage": float(group['tip_pct'].mean() / 100),
        "description": f"Avg party size: {group['size'].mean():.1f}, {len(group)} tables"
    })

# Save grouped by day/time
with open('data/tips_grouped_daytime.json', 'w') as f:
    json.dump(grouped_data, f, indent=2)

# Option 3: Group by party size
size_data = []
for size, group in tips.groupby('size'):
    size_data.append({
        "name": f"Party of {size}",
        "category": f"Size {size}",
        "magnitude": float(group['total_bill'].sum()),
        "percentage": float(group['tip_pct'].mean() / 100),
        "description": f"{len(group)} tables, avg bill: ${group['total_bill'].mean():.2f}"
    })

# Save grouped by party size
with open('data/tips_grouped_size.json', 'w') as f:
    json.dump(size_data, f, indent=2)

# Option 4: Group by smoker/non-smoker and day
smoker_day_data = []
for (smoker, day), group in tips.groupby(['smoker', 'day']):
    smoker_day_data.append({
        "name": f"{day} - {'Smoking' if smoker == 'Yes' else 'Non-smoking'}",
        "category": 'Smoking' if smoker == 'Yes' else 'Non-smoking',
        "magnitude": float(group['total_bill'].sum()),
        "percentage": float(group['tip_pct'].mean() / 100),
        "description": f"{len(group)} tables, avg tip: ${group['tip'].mean():.2f}"
    })

# Save grouped by smoker/day
with open('data/tips_grouped_smoker.json', 'w') as f:
    json.dump(smoker_day_data, f, indent=2)

# Print summary statistics
print("Tips Dataset Summary:")
print(f"Total records: {len(tips)}")
print(f"Bill range: ${tips['total_bill'].min():.2f} - ${tips['total_bill'].max():.2f}")
print(f"Tip percentage range: {tips['tip_pct'].min():.1f}% - {tips['tip_pct'].max():.1f}%")
print(f"Average tip percentage: {tips['tip_pct'].mean():.1f}%")
print("\nFiles generated:")
print("- data/tips_individual.json (all individual records)")
print("- data/tips_grouped_daytime.json (grouped by day and meal time)")
print("- data/tips_grouped_size.json (grouped by party size)")
print("- data/tips_grouped_smoker.json (grouped by smoking preference and day)")

# Also save as CSV for reference
tips.to_csv('data/tips_raw.csv', index=False)