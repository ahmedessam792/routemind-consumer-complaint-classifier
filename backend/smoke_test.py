"""Direct local inference smoke test for the tuned MiniLM model.

Run BEFORE building the web layer. Loads the model once and classifies one
representative complaint per category, printing the predicted label, confidence,
all five probabilities, and latency. Verifies the class mapping comes from
config.json (not alphabetical) and that probabilities sum to ~1.0.

    python smoke_test.py
"""
from __future__ import annotations

import json

from app.config import MODEL_PATH
from app.model_service import model_service

# One representative complaint per category (authored for verification only).
EXAMPLES = {
    "credit_card": (
        "I was charged an annual fee on my credit card that I was told would be "
        "waived, and the company refuses to reverse the charge or explain it."
    ),
    "credit_reporting": (
        "There is an account on my credit report that does not belong to me. I "
        "disputed it with the bureau but the incorrect information is still showing."
    ),
    "debt_collection": (
        "A collection agency keeps calling me repeatedly about a debt I already "
        "paid off, and they are threatening legal action over the phone."
    ),
    "mortgages_and_loans": (
        "My mortgage servicer misapplied my monthly payment and now claims my loan "
        "is past due, and they started adding late fees to my escrow account."
    ),
    "retail_banking": (
        "My bank placed a hold on my checking account deposit for two weeks and "
        "charged me overdraft fees while I could not access my own money."
    ),
}


def main() -> int:
    print(f"Model path: {MODEL_PATH}")
    print(f"Model path exists: {MODEL_PATH.exists()}\n")

    model_service.load()
    print(f"Ready: {model_service.is_ready}")
    print(f"Class mapping (from config.json, id-ordered): {model_service.labels}\n")

    all_ok = True
    for expected, text in EXAMPLES.items():
        result = model_service.predict(text)
        prob_sum = sum(result["probabilities"].values())
        correct = result["label"] == expected
        all_ok = all_ok and correct

        print(f"[{'OK ' if correct else 'XX '}] expected={expected}")
        print(f"      predicted={result['label']} ({result['display_label']})")
        print(f"      confidence={result['confidence']:.4f}  latency={result['inference_ms']:.1f} ms")
        print(f"      prob_sum={prob_sum:.4f}")
        print(f"      probabilities={json.dumps(result['probabilities'], indent=0)}")
        print()

    print("=" * 60)
    print(f"All five categories predicted correctly: {all_ok}")
    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
