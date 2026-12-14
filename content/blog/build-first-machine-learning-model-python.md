---
title: How to Build Your First Machine Learning Model in Python
short_title: Build Your First ML Model
seo_title: How to Build Your First Machine Learning Model in Python
seo_description: "Build your first machine learning model in Python with Scikit-learn: baseline, pipeline, training, evaluation, cross-validation and saving the model."
excerpt: Build a complete machine learning model in Python, step by step: load data, set a baseline, train two models, evaluate them properly, cross-validate and save the result.
category: data-science
tags: [machine learning, python, scikit-learn, tutorial, beginners]
primary_keyword: build first machine learning model python
secondary_keywords: [machine learning tutorial python, scikit-learn tutorial, first ml project, train a model in python]
related_course: ai-ml-engineering
image_alt: "TOPq Academy cover titled ‘How to Build Your First Machine Learning Model in Python’, with a scatter plot with an orange trend line"
publish_order: 14
published_at: 2026-12-04
---

Reading about machine learning only takes you so far. The concepts (training, testing, overfitting, metrics) really click when you build a model yourself and see the numbers change.

In this tutorial you will build a complete classification model in Python using **Scikit-learn**, the standard library for classical machine learning. You will follow the same workflow professionals use: load and explore data, set a baseline, build a pipeline, train and compare models, evaluate properly, cross-validate and save the model for later use.

If the concepts are new, read [What is machine learning?](/blog/what-is-machine-learning) first.

## What we will build

We use the **Breast Cancer Wisconsin (Diagnostic) dataset**, which is included with Scikit-learn so no download is needed. Each row describes measurements computed from a digitised image of a breast tissue sample, and the label says whether the sample was malignant or benign.

Our goal: **predict whether a sample is malignant or benign from its measurements.**

> This is a learning exercise on a public research dataset. Real medical models require clinical expertise, much larger validated datasets and regulatory approval.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install scikit-learn pandas joblib
```

Work in a Jupyter notebook or a Python file.

## Step 1: Load and explore the data

```python
from sklearn.datasets import load_breast_cancer

data = load_breast_cancer(as_frame=True)
X = data.data              # features: a DataFrame of 30 measurements
y = data.target            # labels: 0 = malignant, 1 = benign

print(X.shape)
print(X.columns[:5].tolist())
print(y.value_counts().rename(index=dict(enumerate(data.target_names))))
```

You should see 569 rows and 30 feature columns, with more benign than malignant samples. Always check **class balance** early, because it affects which metrics are meaningful.

Explore a little more:

```python
print(X.describe().T[["mean", "min", "max"]].head(8))
print(X.isna().sum().sum())   # count of missing values
```

The features have very different scales (some are below 1, others in the hundreds), which matters for some algorithms. There are no missing values in this dataset; real-world data is rarely this tidy.

## Step 2: Split into training and test sets

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)
print(len(X_train), len(X_test))
```

- **`test_size=0.2`** keeps 20% of the data aside for a final, honest evaluation.
- **`stratify=y`** keeps the same class proportions in both sets.
- **`random_state=42`** makes the split reproducible.

The test set must not be used for any decision during training. Otherwise your results will be too optimistic.

## Step 3: Set a baseline

Before training a real model, check what a trivial strategy achieves:

```python
from sklearn.dummy import DummyClassifier
from sklearn.metrics import accuracy_score

baseline = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
print("Baseline accuracy:", accuracy_score(y_test, baseline.predict(X_test)))
```

Always predicting "benign" gives roughly 63% accuracy. Any useful model must clearly beat this. Baselines stop you from being impressed by numbers that are not actually good.

## Step 4: Build a pipeline and train a model

We start with **logistic regression**, a simple and interpretable classifier. Because it is sensitive to feature scale, we combine scaling and the model in a **pipeline**:

```python
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

log_reg = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
log_reg.fit(X_train, y_train)
print("Logistic regression accuracy:", accuracy_score(y_test, log_reg.predict(X_test)))
```

**Why a pipeline?** The scaler learns its mean and standard deviation from the **training data only**, then applies the same transformation to test data. Scaling the whole dataset before splitting would leak test information into training, a common beginner mistake called **data leakage**.

## Step 5: Try a second model

Next, a **random forest**, an ensemble of decision trees that handles non-linear patterns and does not need scaling:

```python
from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(n_estimators=300, random_state=42)
forest.fit(X_train, y_train)
print("Random forest accuracy:", accuracy_score(y_test, forest.predict(X_test)))
```

Both models should score far above the baseline. Do not choose between them on accuracy alone; look more closely first.

## Step 6: Evaluate properly

Accuracy hides important detail. In a medical screening context, **missing a malignant case is much worse than a false alarm**. Look at the confusion matrix and per-class metrics:

```python
from sklearn.metrics import classification_report, confusion_matrix

pred = log_reg.predict(X_test)
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred, target_names=data.target_names))
```

How to read it:

- **Confusion matrix:** rows are true classes and columns are predictions. The off-diagonal numbers are mistakes.
- **Precision (malignant):** of the samples predicted malignant, how many really were.
- **Recall (malignant):** of the truly malignant samples, how many the model caught. For screening, this is critical.
- **F1-score:** the balance between precision and recall.

Run the same report for the random forest and compare **recall on the malignant class**, not just overall accuracy.

## Step 7: Cross-validate for a more reliable estimate

A single test split can be lucky or unlucky. **Cross-validation** trains and evaluates the model several times on different splits of the training data:

```python
from sklearn.model_selection import cross_val_score

for name, model in [("logistic regression", log_reg), ("random forest", forest)]:
    scores = cross_val_score(model, X_train, y_train, cv=5, scoring="f1")
    print(f"{name}: F1 {scores.mean():.3f} ± {scores.std():.3f}")
```

If the average is high and the variation is small, the model is stable. Use cross-validation, not the test set, to compare models and tune settings, and keep the test set for the final check.

## Step 8: Understand what the model learnt

For the random forest, feature importances show which measurements influenced predictions most:

```python
import pandas as pd

importances = pd.Series(forest.feature_importances_, index=X.columns)
print(importances.sort_values(ascending=False).head(8))
```

Interpreting models builds trust and helps you spot problems, such as a model relying on a feature that should not be available at prediction time.

## Step 9: Save and reuse the model

```python
import joblib

joblib.dump(log_reg, "cancer_model.joblib")

loaded = joblib.load("cancer_model.joblib")
sample = X_test.iloc[[0]]
print("Prediction:", data.target_names[loaded.predict(sample)[0]])
print("Probability (malignant, benign):", loaded.predict_proba(sample).round(3))
```

Because we saved the whole pipeline, scaling is applied automatically to new data. Only load model files you created or trust, because loading a joblib file can execute code.

## What you have learnt

You have followed the full machine learning workflow:

1. Explore data and check class balance.
2. Split data with stratification.
3. Set a baseline.
4. Use pipelines to prevent leakage.
5. Train and compare models.
6. Evaluate with metrics that match the real-world cost of errors.
7. Cross-validate.
8. Interpret the model.
9. Save it for reuse.

## Next steps

- **Tune hyperparameters** with `GridSearchCV` or `RandomizedSearchCV`.
- **Adjust the decision threshold** to increase recall for the malignant class, and observe the precision trade-off.
- **Use a messier dataset** with missing values and categorical columns, adding `SimpleImputer` and `OneHotEncoder` to your pipeline via `ColumnTransformer`.
- **Deploy the model** behind an API with FastAPI, or build a Streamlit demo.
- **Build portfolio projects:** see [machine learning projects for students](/blog/machine-learning-projects-for-students).

## Frequently asked questions

### Why did we use logistic regression first?

It is fast, interpretable and often a strong baseline. Starting simple helps you judge whether complex models are worth it.

### What accuracy is "good"?

It depends on the problem and the baseline. Always compare with a simple baseline and focus on the metric that reflects real costs, such as recall for disease screening.

### Do I need a GPU for this?

No. Classical machine learning on small and medium datasets runs comfortably on a normal laptop.

### What should I learn after Scikit-learn?

Deeper feature engineering, model deployment, and then deep learning with PyTorch or TensorFlow. See [how to become an AI engineer](/blog/how-to-become-an-ai-engineer).

## Conclusion

Your first machine learning model is less about the algorithm and more about the workflow: honest splits, baselines, leakage-free pipelines, meaningful metrics and cross-validation. Master this process on a clean dataset, then apply it to messier real-world data and deploy the results.

**Go from first model to deployed ML systems.** TOPq Academy's 12-week [AI & Machine Learning Engineering course](/courses/ai-ml-engineering) in Mysore and live online covers data preprocessing, supervised and unsupervised learning, model training and evaluation, deep learning and deployment through projects such as customer churn prediction. [Contact us](/contact) to learn more.

### References

- Scikit-learn, [Breast cancer Wisconsin (diagnostic) dataset](https://scikit-learn.org/stable/datasets/toy_dataset.html#breast-cancer-dataset)
- Scikit-learn, [Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html)
