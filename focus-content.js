const pythonReading = [
  {
    "id": "comprehensions",
    "title": "Comprehensions",
    "url": "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions",
    "idea": "A comprehension constructs a collection from an iterable. The filter sees the original value before the expression transforms it. Use a list to preserve order and duplicates, a set to keep unique values, and a dictionary to associate keys with values. A later assignment to the same dictionary key replaces the earlier value.",
    "example": "scores = [4, 7, 9]\nprint([n * 2 for n in scores if n >= 7])\nprint({i: n for i, n in enumerate(scores)})",
    "exercises": [
      {
        "prompt": "Strip whitespace and discard blank names. Keep the original order.",
        "setup": "names = [' Jo ', '', '   ', 'Sam']",
        "solution": "[n.strip() for n in names if n.strip()]",
        "expected": "['Jo', 'Sam']"
      },
      {
        "prompt": "Keep the original zero-based positions of passing scores. The pass mark is 7.",
        "setup": "scores = [4, 7, 9]",
        "solution": "[(i, n) for i, n in enumerate(scores) if n >= 7]",
        "expected": "[(1, 7), (2, 9)]"
      },
      {
        "prompt": "Map each nonempty, normalized name to its length. Ignore case and surrounding spaces.",
        "setup": "names = [' Jo ', 'JO', 'Sam', ' ']",
        "solution": "{n.strip().lower(): len(n.strip()) for n in names if n.strip()}",
        "expected": "{'jo': 2, 'sam': 3}"
      }
    ]
  },
  {
    "id": "generators",
    "title": "Generators",
    "url": "https://docs.python.org/3/tutorial/classes.html#generators",
    "idea": "A generator yields one value at a time. Calling a generator function creates an iterator. Its body runs when you request a value. Each yield suspends execution and preserves local state. Iterating again continues from the same position. Recreate the generator if you need a second pass.",
    "example": "squares = (n*n for n in [2, 3, 4])\nprint(next(squares))\nprint(list(squares))\nprint(list(squares))",
    "exercises": [
      {
        "prompt": "Yield even numbers including zero. Consume the iterator to inspect the result.",
        "setup": "values = [0, 3, 4]",
        "solution": "def evens(values):\n    for n in values:\n        if n % 2 == 0:\n            yield n\nanswer = list(evens(values))",
        "expected": "[0, 4]"
      },
      {
        "prompt": "Use a generator expression to sum positive values without an intermediate list.",
        "setup": "values = [-2, 3, 0, 8]",
        "solution": "sum(n for n in values if n > 0)",
        "expected": "11"
      },
      {
        "prompt": "Write a generator that yields the running balance after each transaction.",
        "setup": "values = [2, -3, 8]",
        "solution": "def balances(values):\n    total = 0\n    for n in values:\n        total += n\n        yield total\nanswer = list(balances(values))",
        "expected": "[2, -1, 7]"
      }
    ]
  },
  {
    "id": "decorators",
    "title": "Decorators",
    "url": "https://docs.python.org/3/glossary.html#term-decorator",
    "idea": "A decorator receives a function and returns a replacement. Writing @twice above score rebinds score to twice(score) at definition time. The wrapper runs on each call. Forward positional and keyword arguments to keep the original calling convention. Use functools.wraps to preserve the original name and documentation.",
    "example": "def twice(fn):\n    def wrapped():\n        return 2 * fn()\n    return wrapped\n\n@twice\ndef score():\n    return 7\n\nprint(score())",
    "exercises": [
      {
        "prompt": "Write a decorator that uppercases a returned string. Apply it to hello.",
        "setup": "def hello():\n    return 'hello'",
        "solution": "def shout(fn):\n    def wrapped():\n        return fn().upper()\n    return wrapped\nanswer = shout(hello)()",
        "expected": "'HELLO'"
      },
      {
        "prompt": "Double the result of add while supporting a keyword argument. Call the decorated function with 2 and b=3.",
        "setup": "def add(a, b):\n    return a + b",
        "solution": "def double(fn):\n    def wrapper(*args, **kwargs):\n        return 2 * fn(*args, **kwargs)\n    return wrapper\nanswer = double(add)(2, b=3)",
        "expected": "10"
      },
      {
        "prompt": "Count calls using a closure. Call the wrapped function twice and return its call count and original name.",
        "setup": "from functools import wraps\ndef ping():\n    return 'pong'",
        "solution": "def count(fn):\n    @wraps(fn)\n    def wrap():\n        wrap.calls += 1\n        return fn()\n    wrap.calls = 0\n    return wrap\nf = count(ping)\nf(); f()\nanswer = (f.calls, f.__name__)",
        "expected": "(2, 'ping')"
      }
    ]
  },
  {
    "id": "dataclasses",
    "title": "Dataclasses",
    "url": "https://docs.python.org/3/library/dataclasses.html",
    "idea": "A dataclass derives an initializer, readable representation and equality comparison from annotated fields. By default, equality compares the field values of instances of the same class. Annotations describe intended types but do not validate inputs. Use field(default_factory=list) to create a fresh list per instance.",
    "example": "from dataclasses import dataclass, field\n\n@dataclass\nclass Score:\n    name: str\n    points: int = 0\n\nprint(Score('Jo'))\nprint(Score('Jo') == Score('Jo', 0))",
    "exercises": [
      {
        "prompt": "Create a Product dataclass with name and quantity. Give quantity a default of 1. Return the quantity for Tea.",
        "setup": "from dataclasses import dataclass",
        "solution": "@dataclass\nclass Product:\n    name: str\n    quantity: int = 1\nanswer = Product('Tea').quantity",
        "expected": "1"
      },
      {
        "prompt": "Define a Basket with an independent list per instance. Add tea to the first basket. Return both lists as a tuple.",
        "setup": "from dataclasses import dataclass, field",
        "solution": "@dataclass\nclass Basket:\n    items: list = field(default_factory=list)\na, b = Basket(), Basket()\na.items.append('tea')\nanswer = (a.items, b.items)",
        "expected": "(['tea'], [])"
      },
      {
        "prompt": "Build Score records using a comprehension. Sum passing points (7 or more) with a generator and double the result using a decorator.",
        "setup": "rows = [('Jo', 4), ('Sam', 7), ('Lee', 9)]\n# Run the Score example above first.",
        "solution": "def twice(fn):\n    return lambda: 2 * fn()\nscores = [Score(*row) for row in rows]\n@twice\ndef total():\n    return sum(s.points for s in scores if s.points >= 7)\nanswer = total()",
        "expected": "32"
      }
    ]
  }
];
const practiceReading = [
  {
    "id": "lab-linear-algebra",
    "title": "Linear algebra",
    "idea": "Matrix multiplication combines rows of the left operand with columns of the right. The inner dimensions must agree. Check results with an identity matrix and a non-square case.",
    "example": "# A row of customer features times a column of weights.\nfeatures = [3, 5]\nweights = [2, -1]\nscore = sum(x*w for x, w in zip(features, weights))\nprint(score)\nassert score == 1",
    "exercises": [
      {
        "prompt": "*Mathematics for Machine Learning* ch. 2: work ≥5 exercises (matrix ops, inverse, rank); check each in NumPy.",
        "url": ""
      },
      {
        "prompt": "Compute eigenvalues/eigenvectors of a 3×3 symmetric matrix by hand, confirm with numpy.linalg.eigh; explain the difference in use vs SVD.",
        "url": ""
      },
      {
        "prompt": "MML ch. 4: implement PCA from scratch (covariance → eigh → top-k projection); reconstruct from components, measure error vs rank.",
        "url": ""
      },
      {
        "prompt": "3Blue1Brown *Essence of Linear Algebra* ch. 7–14: after each video, restate the idea in one paragraph without looking.",
        "url": ""
      },
      {
        "prompt": "Write a short script that detects a near-singular matrix (condition number) and explains why in comments.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-calculus",
    "title": "Calculus",
    "idea": "A derivative measures local sensitivity. For a composition, multiply local derivatives along a path and sum the contributions from all paths. Compare your calculation to a centered finite difference.",
    "example": "# Compare the slope of x² at 3 with the analytic derivative.\nx, h = 3, 0.0001\nslope = ((x+h)**2 - (x-h)**2) / (2*h)\nprint(slope, 2*x)\nassert abs(slope - 2*x) < 1e-6",
    "exercises": [
      {
        "prompt": "Khan Academy multivariable calculus: partial-derivative + chain-rule drills until ~90% accuracy.",
        "url": ""
      },
      {
        "prompt": "Derive the gradient of logistic loss wrt weights by hand; check with finite differences.",
        "url": ""
      },
      {
        "prompt": "Hand-compose the Jacobian of a 2-layer MLP (one hidden layer, ReLU) — the paper exercise for Week 5.",
        "url": ""
      },
      {
        "prompt": "Verify your chain-rule code against torch.autograd on a random 3-layer net.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-probability-statistics",
    "title": "Probability & statistics",
    "idea": "An estimator varies across samples. Separate sampling variability from bias by repeating the same experiment with independent draws and comparing the mean estimate to the known truth.",
    "example": "from random import Random\nfrom statistics import mean, pstdev\nrng = Random(42)\nfor size in [10, 100]:\n    estimates = [mean(rng.random() < 0.6 for _ in range(size)) for _ in range(500)]\n    print(size, 'mean', round(mean(estimates), 3), 'spread', round(pstdev(estimates), 3))",
    "exercises": [
      {
        "prompt": "*Practical Statistics for Data Scientists* ch. 1–9: end-of-chapter problems, ≥3 per chapter.",
        "url": ""
      },
      {
        "prompt": "Derive MLE vs MAP for a Gaussian (with/without prior); plot the prior's effect on the estimate.",
        "url": ""
      },
      {
        "prompt": "Simulate the CLT: sum of exponentials → normal; plot convergence for n = 1, 5, 30.",
        "url": ""
      },
      {
        "prompt": "Pick the right test in 5 scenarios (t-test vs chi-square vs Mann-Whitney); justify each in one sentence.",
        "url": ""
      },
      {
        "prompt": "Compute a 95% CI for a proportion by hand, then with statsmodels; explain the method difference.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-dev-setup-tooling",
    "title": "Dev setup & tooling",
    "idea": "An isolated environment ties a project to its dependencies. Check which interpreter runs the notebook with sys.executable and record exact versions so a fresh environment can reproduce your result.",
    "example": "# Your notebook kernel may use a different interpreter than your terminal.\nimport sys, platform\nprint(platform.python_version())\nprint(sys.executable)\nprint('Virtual environment:', sys.prefix != sys.base_prefix)",
    "exercises": [
      {
        "prompt": "Pre-commit config (ruff/black) on ds-toolkit; make it fail on a deliberately ugly commit.",
        "url": ""
      },
      {
        "prompt": "tmux + ssh + cron drill: schedule a daily job that appends a timestamped line to a log file.",
        "url": ""
      },
      {
        "prompt": "ps/kill/top drill: spawn a runaway process, find it, kill it, read its memory in top.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-git",
    "title": "Git",
    "idea": "A commit records a snapshot and its parents. The working tree, index and last commit are distinct. Compare an unstaged edit with a staged one in a disposable practice repository.",
    "example": "# Model the three snapshots without touching the actual repository.\nhead = {'score.py': 'return 0'}\nwork = head.copy()\nwork['score.py'] = 'return 1'\nindex = work.copy()  # stage this version\nwork['score.py'] = 'return 2'\nprint('Commit would contain:', index['score.py'])\nprint('Still unstaged:', work['score.py'])",
    "exercises": [
      {
        "prompt": "Learn Git Branching (interactive): finish levels 1–2 (basic + rebase/interactive).",
        "url": ""
      },
      {
        "prompt": "Create a messy 5-commit branch, clean it with interactive rebase into 2 coherent commits.",
        "url": ""
      },
      {
        "prompt": "Intentionally create a merge conflict, resolve it, and write the resolution reasoning in the commit body.",
        "url": ""
      },
      {
        "prompt": "Audit .gitignore on ds-course: no checkpoint files, no env dirs, no secrets.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-from-scratch",
    "title": "From scratch",
    "idea": "Fit learns parameters from training data. Predict applies those parameters to unseen rows. Begin with a tiny hand-computed example to verify shapes, signs and intercepts before optimizing.",
    "example": "# Fit a slope through the origin by least squares.\ntrain = [(1, 2), (2, 4), (3, 6)]\nw = sum(x*y for x,y in train) / sum(x*x for x,y in train)\nprint('Prediction at 5:', w*5)\nassert w == 2",
    "exercises": [
      {
        "prompt": "kNN: implement + plot decision boundary on synthetic moons; compare k = 1/5/25.",
        "url": ""
      },
      {
        "prompt": "Logistic regression: gradient descent AND a Newton step; compare convergence curves.",
        "url": ""
      },
      {
        "prompt": "Decision tree: information-gain splits, max-depth control, pruning by validation set.",
        "url": ""
      },
      {
        "prompt": "Random forest: bagging + feature subsampling; plot OOB error.",
        "url": ""
      },
      {
        "prompt": "Gradient boosting: derive the stump-boosting step for squared loss by hand, then implement a tiny GBM; verify it beats a single stump.",
        "url": ""
      },
      {
        "prompt": "Regularization: ridge via closed form, lasso via coordinate descent; plot coefficient paths vs λ.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-theory-metrics",
    "title": "Theory & metrics",
    "idea": "Metrics encode tradeoffs. Precision conditions on predicted positives, recall on actual positives. Tabulate false alarms and missed cases separately and vary the decision threshold.",
    "example": "scores, truth = [0.9, 0.7, 0.4, 0.1], [1, 0, 1, 0]\nfor threshold in [0.4, 0.8]:\n    predicted = [s >= threshold for s in scores]\n    tp = sum(p and y for p,y in zip(predicted, truth))\n    print(threshold, 'precision', tp/sum(predicted), 'recall', tp/sum(truth))",
    "exercises": [
      {
        "prompt": "Derive the bias-variance decomposition on paper; reproduce the U-shape empirically with polynomial fits.",
        "url": ""
      },
      {
        "prompt": "Implement AUC from scratch (rank-based); compare to sklearn.roc_auc_score; explain tie handling.",
        "url": ""
      },
      {
        "prompt": "One paragraph each: why AUC ≠ balanced accuracy; when F1 beats accuracy; what calibration means.",
        "url": ""
      },
      {
        "prompt": "Calibration drill: fit Platt + isotonic calibration; plot reliability curves before/after.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-pipeline-mastery",
    "title": "Pipeline mastery",
    "idea": "A fitted transformation stores statistics. Learn those statistics inside each training fold, then apply them unchanged to validation rows. A pipeline keeps this order reproducible.",
    "example": "from statistics import mean\ntrain, future = [1, 2, 3], [100]\ncenter = mean(train)\nprint('Honest feature:', future[0] - center)\nprint('Leaked feature:', future[0] - mean(train + future))",
    "exercises": [
      {
        "prompt": "Build a full Pipeline + ColumnTransformer for a Kaggle tabular set without looking anything up; time it.",
        "url": ""
      },
      {
        "prompt": "Optuna study: 50 trials on a small model; read the importance plot; explain the top 3 features.",
        "url": ""
      },
      {
        "prompt": "Leakage drill: put a scaler outside vs inside the pipeline; measure the optimistic bias.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-week-4-5-fundamentals",
    "title": "Week 4–5 — fundamentals",
    "idea": "A layer applies an affine transformation and usually a nonlinear function. The forward pass stores intermediates and the backward pass uses them to propagate gradients. Verify a tiny network by hand.",
    "example": "# One gradient step for loss = (w*x - y)².\nx, y, w = 2, 6, 1\nerror = w*x - y\ngradient = 2 * error * x\nw -= 0.1 * gradient\nprint('Loss before and after:', error**2, (w*x-y)**2)",
    "exercises": [
      {
        "prompt": "Welch Labs ch. 1 exercises (p. 52): implement the perceptron rule; find a case where it fails.",
        "url": ""
      },
      {
        "prompt": "Welch Labs ch. 2 exercises (p. 99): implement GD + momentum; plot loss curves for 3 learning rates.",
        "url": ""
      },
      {
        "prompt": "Welch Labs ch. 3 exercises (p. 137) — then Karpathy's micrograd: implement autograd from scratch; verify gradients numerically.",
        "url": ""
      },
      {
        "prompt": "Welch Labs ch. 4 exercises (p. 177): loss-landscape exploration; explain \"geometry of depth\" in one paragraph.",
        "url": ""
      },
      {
        "prompt": "d2l.ai ch. 2–4 exercises: linear regression from scratch → MLP with PyTorch.",
        "url": ""
      },
      {
        "prompt": "Experiment: 10-layer plain MLP vs 10-layer with residual connections; plot training loss (vanishing gradients).",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-week-6-7-pytorch-cnns",
    "title": "Week 6–7 — PyTorch & CNNs",
    "idea": "A convolution reuses a local filter at many positions. Track batch, channel, height and width at every layer. For unit dilation the output width is floor((width + 2*padding - kernel)/stride) + 1.",
    "example": "# Slide a one-dimensional edge filter over five pixels, stride 1.\npixels = [0, 0, 1, 1, 0]\nkernel = [-1, 1]\nedges = [sum(a*b for a,b in zip(pixels[i:i+2], kernel)) for i in range(4)]\nprint(edges)\nassert edges == [0, 1, 0, -1]",
    "exercises": [
      {
        "prompt": "Welch Labs ch. 5 exercises (p. 213): visualize which layer learns what (feature maps).",
        "url": ""
      },
      {
        "prompt": "Implement a ResNet block from memory; verify shapes with a dummy tensor.",
        "url": ""
      },
      {
        "prompt": "Training-loop drill: write the full loop (train/eval mode, no_grad, zero_grad order) without notes; break it once on purpose and diagnose.",
        "url": ""
      },
      {
        "prompt": "Transfer learning: freeze-all-head vs fine-tune-last-block on Project 2a data; log to W&B.",
        "url": ""
      },
      {
        "prompt": "BatchNorm vs LayerNorm: run both on a small CNN with batch size 8; explain the difference you observe.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-week-9-11-sequences-transformers",
    "title": "Week 9–11 — sequences & transformers",
    "idea": "Attention compares queries to keys, normalizes scores over visible positions and uses those weights to average values. A causal mask prevents a prediction from reading later tokens.",
    "example": "from math import exp\n# Query at position 2 cannot see the third key.\nscores = [1, 2, 100]\nvisible = scores[:2]\nweights = [exp(x-max(visible)) for x in visible]\nprint([round(x/sum(weights), 3) for x in weights] + [0.0])",
    "exercises": [
      {
        "prompt": "Implement multi-head attention from scratch in NumPy; verify against torch.nn.MultiheadAttention with the same seed.",
        "url": ""
      },
      {
        "prompt": "Karpathy \"Let's build GPT\": type every line; then remove positional encoding and measure the damage on a tiny corpus.",
        "url": ""
      },
      {
        "prompt": "Welch Labs ch. 8 exercises (p. 290): Q/K/V drills; explain what DeepSeek-style changes fix.",
        "url": ""
      },
      {
        "prompt": "Hugging Face: fine-tune a BERT-class model on a small text task (Project 2b); write the eval suite first.",
        "url": ""
      },
      {
        "prompt": "LoRA drill: rank 4 vs 8; compare trainable-parameter counts and loss curves.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-week-8-13-modern-dl",
    "title": "Week 8–13 — modern DL",
    "idea": "Representations can be learned from reconstruction, prediction or contrast. Identify the target, what information the encoder sees, and a baseline that could exploit a shortcut.",
    "example": "# Compare two candidate embeddings by angle, ignoring scale.\nfrom math import hypot\nquery = (3, 4)\nfor candidate in [(30, 40), (4, -3)]:\n    dot = sum(a*b for a,b in zip(query, candidate))\n    print(candidate, dot / (hypot(*query)*hypot(*candidate)))",
    "exercises": [
      {
        "prompt": "Welch Labs ch. 6 exercises (p. 239): scaling-law intuition — predict loss from a compute budget; sanity-check against a published curve.",
        "url": ""
      },
      {
        "prompt": "Welch Labs ch. 9 exercises (p. 345): generation walkthrough; explain why diffusion sampling is iterative refinement.",
        "url": ""
      },
      {
        "prompt": "CLIP zero-shot: classify 10 of your own images with zero-shot prompts; write up the 3 failures.",
        "url": ""
      },
      {
        "prompt": "RAG toy: chunk → embed → retrieve → generate on your own notes; name one failure mode.",
        "url": ""
      },
      {
        "prompt": "Tokenizer gotchas: compare BPE vs wordpiece on the same text; count tokens for code vs prose.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-week-6-8-regularization",
    "title": "Week 6–8 — regularization",
    "idea": "Regularization discourages fitting noise. Track training and validation losses separately. Disable training-only behavior such as dropout during evaluation and compare using the same split.",
    "example": "# Early stopping chooses a checkpoint using validation loss.\ntrain = [0.8, 0.5, 0.3, 0.1]\nvalidation = [0.9, 0.6, 0.45, 0.7]\nbest = min(range(len(validation)), key=validation.__getitem__)\nprint('Epoch', best+1, 'validation', validation[best], 'training', train[best])",
    "exercises": [
      {
        "prompt": "Ablation table: dropout rate × augmentation × weight decay on Project 2a; fill a 3×3 grid, pick a winner with a reason.",
        "url": ""
      },
      {
        "prompt": "Demonstrate the train/eval dropout bug on purpose (forget model.eval()); measure the eval-metric damage.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-sql",
    "title": "SQL",
    "idea": "A join can multiply rows. Aggregate both inputs to the intended grain first. A window expression computes over related rows while retaining each output row. Specify ordering and a frame explicitly.",
    "example": "import sqlite3\ndb = sqlite3.connect(':memory:')\nprint(db.execute('''\nWITH events(id) AS (VALUES ('A'), ('A'), ('B'), (NULL))\nSELECT COUNT(*), COUNT(id), COUNT(DISTINCT id) FROM events\n''').fetchone())",
    "exercises": [
      {
        "prompt": "LeetCode SQL 50 study plan: complete all 50.",
        "url": ""
      },
      {
        "prompt": "Window-function drill from scratch on a local SQLite db: rank(), lag(), running totals, 7-day moving average — no googling.",
        "url": ""
      },
      {
        "prompt": "Practice Window Functions: 20+ exercises with answers; redo the ones you get wrong in SQLite.",
        "url": "https://www.practicewindowfunctions.com/"
      },
      {
        "prompt": "SQL Drills: guided lesson, then hands-on query writing without setup.",
        "url": "https://sqldrills.com/window-functions-sql-practice-exercises"
      },
      {
        "prompt": "Write one query that answers a business question on Project 1 data (e.g., retention by cohort); paste it into the project README.",
        "url": ""
      },
      {
        "prompt": "One paragraph each: inner vs left vs anti join, with a query example for each.",
        "url": ""
      },
      {
        "prompt": "Join orders (A,60) and (B,25) to three items for A and none for B. Return two orders, three items and total revenue of 85.",
        "url": ""
      },
      {
        "prompt": "Generate a seven-day calendar including missing sales dates. Contrast a seven-row rolling sum with a seven-day range on sparse data.",
        "url": ""
      },
      {
        "prompt": "Deduplicate event revisions using row_number ordered by update time and source sequence. Replay a partition and verify identical totals.",
        "url": ""
      },
      {
        "prompt": "Solve a timed funnel case where events must occur in order within 24 hours. Explain how you handle a second signup.",
        "url": ""
      },
      {
        "prompt": "Count distinct known buyers from A, A, B and NULL using a VALUES table. Return row count, known IDs and distinct buyers. Expect 4, 3 and 2.",
        "url": ""
      },
      {
        "prompt": "Compute day-7 retention by signup week. Exclude users whose full window has not elapsed. Cover repeat events and a cohort with zero returns.",
        "url": ""
      },
      {
        "prompt": "Build a CTE for each customer’s first purchase. Count new and returning customers by month without counting repeat purchases twice.",
        "url": ""
      },
      {
        "prompt": "Assign train and validation splits by user with a stable key. Prove with an anti join that no user crosses the split.",
        "url": ""
      },
      {
        "prompt": "Find the highest-value order per customer using row_number. Break ties deterministically. Compare with rank on tied prices.",
        "url": ""
      },
      {
        "prompt": "Aggregate TP, FP and FN for thresholds 0.2, 0.5 and 0.8. Return NULL for undefined precision instead of a misleading zero.",
        "url": ""
      },
      {
        "prompt": "Detect users assigned to multiple variants and compare counts at event and user level. Explain which belongs in a sample ratio check.",
        "url": ""
      },
      {
        "prompt": "Build a trailing 28-day feature ending yesterday. Add a future order and verify every earlier feature is unchanged.",
        "url": ""
      },
      {
        "prompt": "Compute recall at five per user using distinct relevant item IDs. Exclude users with no labels and report how many were excluded.",
        "url": ""
      },
      {
        "prompt": "Audit a generated sample table for duplicate hashes by model and seed. Report the proportion of unique outputs.",
        "url": ""
      },
      {
        "prompt": "Measure how often the labeled source appears in the first five retrieved chunks. Avoid counting multiple chunks from one source twice.",
        "url": ""
      },
      {
        "prompt": "Calculate the p95 latency and fraction of missing inputs per client version. Flag a shift that is invisible in global averages.",
        "url": ""
      },
      {
        "prompt": "Build a dated evaluation cohort using only records observed by the cutoff. Count rows lost at each inclusion rule.",
        "url": ""
      },
      {
        "prompt": "Compare error rates and counts across segments. Keep unknown categories and show where a global score hides a failure.",
        "url": ""
      },
      {
        "prompt": "Summarize candidate and baseline response times by release. Flag any candidate above 250 ms at the 95th percentile.",
        "url": ""
      },
      {
        "prompt": "Measure application-to-interview conversion by submission cohort using synthetic data. Report pending cases separately.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-pipelines-orchestration",
    "title": "Pipelines & orchestration",
    "idea": "An idempotent pipeline produces the same output when a partition is replayed. Define its unique key, update rule and behavior for late rows. Compare counts and totals after two runs.",
    "example": "batch = [('a', 5), ('b', 8)]\nby_id = {}\nfor replay in range(2):\n    by_id.update(batch)\n    print('Total after run', replay+1, sum(by_id.values()))\nassert sum(by_id.values()) == 13",
    "exercises": [
      {
        "prompt": "Airflow official quickstart: run it; then add retry + exponential backoff to a failing task and watch it recover.",
        "url": ""
      },
      {
        "prompt": "Towards AI Airflow lab guide: Docker-Compose runtime; build working DAGs from install to troubleshooting.",
        "url": "https://towardsai.com/p/machine-learning/apache-airflow-fundamentals-a-one-stop-theory-and-hands-on-lab-guide"
      },
      {
        "prompt": "Build a 2-task DAG (extract → transform) that runs daily via cron; log one real failure and its fix in the week log.",
        "url": ""
      },
      {
        "prompt": "Idempotency drill: run the DAG twice for the same date; prove the output is unchanged.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-spark",
    "title": "Spark",
    "idea": "Spark transformations build a plan. Actions trigger work. Grouping by a different key may shuffle data between partitions. Inspect the plan and look for skew before adding workers.",
    "example": "# Model a partition by integer key. One hot key dominates the work.\nfrom collections import Counter\nkeys = [0]*90 + list(range(10))\nprint(Counter(k % 4 for k in keys))",
    "exercises": [
      {
        "prompt": "DataFrame API drill on a CSV >1 GB: select/filter/group/agg; explain lazy evaluation and where the shuffle happens.",
        "url": ""
      },
      {
        "prompt": "Convert one pandas pipeline to PySpark; compare runtime and memory for the same transform.",
        "url": ""
      },
      {
        "prompt": "Read one Spark UI screenshot and name the slow stage.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-docker-serving",
    "title": "Docker & serving",
    "idea": "Serving joins preprocessing, inference and response validation. Specify input units, missing-value rules and output schema. Compare one fixed example across local and deployed inference.",
    "example": "# Validate the units at a prediction API boundary.\ndef dollars(payload):\n    amount = payload['cents']\n    if type(amount) is not int:\n        raise ValueError('integer cents required')\n    return amount / 100\nassert dollars({'cents': 2500}) == 25\nprint(dollars({'cents': 2500}))",
    "exercises": [
      {
        "prompt": "Play with Docker: run the official get-started flow; then expose a port.",
        "url": "https://play-with-docker.com"
      },
      {
        "prompt": "Containerize Project 01 (multi-stage build); measure image size before/after.",
        "url": ""
      },
      {
        "prompt": "FastAPI: serve Project 01's model behind /predict with input validation; load-test with 50 concurrent requests.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-mlops-cloud",
    "title": "MLOps & cloud",
    "idea": "Reproducibility requires the model, data version, code and environment together. Monitor input quality separately from delayed outcome metrics and define a rollback condition.",
    "example": "# Two models can have identical code but different training data.\nfrom hashlib import sha256\nfor dataset in [b'1,2,3', b'1,2,4']:\n    print({'model': 'baseline-v1', 'data_hash': sha256(dataset).hexdigest()[:12]})",
    "exercises": [
      {
        "prompt": "MLflow: log a full experiment (params, metrics, artifact) for Project 2a; compare two runs in the UI.",
        "url": ""
      },
      {
        "prompt": "Drift toy: compute a simple PSI/KS drift metric between train and a shifted sample; alert threshold in config.",
        "url": ""
      },
      {
        "prompt": "Cloud (Week 12, pick ONE): AWS Skill Builder quest or GCP skills challenge; deploy one endpoint and write the cost note.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-power-design",
    "title": "Power & design",
    "idea": "Power is the probability of detecting a specified effect when it exists. Smaller target effects require more observations. Choose the randomization unit and decision rule before collecting data.",
    "example": "# Rough normal approximation for equal-size groups, 5% two-sided alpha, 80% power.\nfrom math import ceil\np = 0.1\nfor lift in [0.02, 0.01]:\n    n = 2 * p * (1-p) * (1.96+0.84)**2 / lift**2\n    print(lift, 'approximate users per arm:', ceil(n))",
    "exercises": [
      {
        "prompt": "Compute sample size by hand for a toy A/B test (baseline 5%, MDE 1pp, α = 0.05, power = 0.8); verify with statsmodels.stats.power.",
        "url": ""
      },
      {
        "prompt": "Redo the calculation with the same MDE but a 2-week calendar; discuss why duration, not sample size, often binds.",
        "url": ""
      },
      {
        "prompt": "Define guardrail metrics for a hypothetical checkout-redesign test; justify each in one sentence.",
        "url": ""
      },
      {
        "prompt": "Peek-early demo: simulate a test with sequential looks; show false-positive inflation without correction.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-analysis-traps",
    "title": "Analysis traps",
    "idea": "Conditioning on a post-treatment outcome can bias group comparisons. Compare assignment counts, denominators and missingness before interpreting observed lift.",
    "example": "# The winner changes if we condition on clicking.\nfor group, clicks, sales in [('A', 100, 30), ('B', 200, 40)]:\n    print(group, 'per click', sales/clicks, 'per assigned user', sales/1000)",
    "exercises": [
      {
        "prompt": "Simpson's paradox: build a 2-group dataset where the aggregate trend reverses per segment; write the one-paragraph explanation.",
        "url": ""
      },
      {
        "prompt": "Novelty effect: design a check (cohort-by-week split) that would catch it.",
        "url": ""
      },
      {
        "prompt": "Multiple-comparison drill: 20 metrics tested at α = 0.05; compute expected false positives, then apply Bonferroni/BH.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-causal",
    "title": "Causal",
    "idea": "A causal effect contrasts potential outcomes under different interventions. Draw the common causes of treatment and outcome and state the assumptions needed to identify the effect.",
    "example": "# Simulated potential outcomes. Each person benefits by 2.\ncontrol = [1, 2, 8, 9]\ntreated = [y+2 for y in control]\nfrom statistics import mean\nprint('True effect:', mean(treated)-mean(control))\nprint('If only high-baseline people opt in:', mean(treated[2:])-mean(control[:2]))",
    "exercises": [
      {
        "prompt": "Replicate a toy difference-in-differences in NumPy (pre/post × treatment/control); show the parallel-trend assumption breaking.",
        "url": ""
      },
      {
        "prompt": "Placebo test: run DID on a fake outcome treatment cannot affect; confirm ≈ zero effect.",
        "url": ""
      },
      {
        "prompt": "One paragraph each: confounding vs mediation; why RCT beats regression on observational data; when DiD is the right tool.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-forecasting",
    "title": "Forecasting",
    "idea": "Forecast evaluation must mimic the information available at prediction time. Use rolling cutoffs, a fixed horizon and a seasonal baseline. Recompute features at each cutoff.",
    "example": "# One-step forecasts using only yesterday's observation.\nseries = [8, 10, 9, 12, 12]\nerrors = [abs(series[t]-series[t-1]) for t in range(1,len(series))]\nprint('Mean absolute error:', sum(errors)/len(errors))",
    "exercises": [
      {
        "prompt": "*Forecasting: Principles and Practice* ch. 2–5: end-of-chapter exercises on AirPassengers (ETS + ARIMA comparison).",
        "url": ""
      },
      {
        "prompt": "Decompose a real series (trend/seasonal/residual) with statsmodels; interpret each component in one sentence.",
        "url": ""
      },
      {
        "prompt": "Accuracy drill: compare MAPE vs MASE vs RMSE on the same forecast; explain when MAPE misleads.",
        "url": ""
      },
      {
        "prompt": "Backtest properly: rolling-origin evaluation for 3 horizons; plot error vs horizon.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-recommender-systems",
    "title": "Recommender systems",
    "idea": "Retrieval limits which items ranking can ever show. Measure candidate recall separately from ordering quality, then test cold-start users and popularity bias.",
    "example": "relevant = {'a', 'c', 'e'}\ncandidates = ['c','b','a','d']\nprint('Candidate recall:', len(relevant.intersection(candidates))/len(relevant))\nprint('Precision at 2:', len(relevant.intersection(candidates[:2]))/2)",
    "exercises": [
      {
        "prompt": "MovieLens subset: implement user-based CF from scratch (cosine similarity, top-k); evaluate precision@k against a popularity baseline.",
        "url": ""
      },
      {
        "prompt": "Add item-based CF; compare coverage and precision — explain the tradeoff.",
        "url": ""
      },
      {
        "prompt": "Cold-start drill: write what your system does for a brand-new user and a brand-new item.",
        "url": ""
      },
      {
        "prompt": "MMDs recsys chapter: summarize the similarity-metric choices in one paragraph; apply one to MovieLens data.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-ml-system-design",
    "title": "ML system design",
    "idea": "Start with a user decision and measurable objective. Estimate requests per second, latency and storage. Separate batch training from online inference and explain failure recovery.",
    "example": "# Peak capacity for a read-heavy recommendation service.\nfrom math import ceil\naverage = 1_000_000 / 86400\npeak = average*5\nprint('Peak requests per second:', ceil(peak))\nprint('Workers at 20 requests per second each:', ceil(peak/20))",
    "exercises": [
      {
        "prompt": "Fraud detection for a payments product: metrics, baselines, label delay, class imbalance, serving latency, monitoring.",
        "url": ""
      },
      {
        "prompt": "Feed ranking for a content product: candidate generation → ranking → re-rank; offline/online metrics; cold start.",
        "url": ""
      },
      {
        "prompt": "Churn prediction for a subscription: horizon choice, leakage traps, intervention feedback loop.",
        "url": ""
      },
      {
        "prompt": "Search relevance: BM25 baseline → learned ranker; define the eval protocol.",
        "url": ""
      },
      {
        "prompt": "Follow the ML System Design Handbook step-by-step; cross-check with the GeeksforGeeks top-25 ML system design questions.",
        "url": "https://www.systemdesignhandbook.com/guides/machine-learning-system-design-interview/"
      },
      {
        "prompt": "Re-do one design a week later from memory; diff the two docs.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-whiteboard-derivations",
    "title": "Whiteboard derivations",
    "idea": "Start with scalar notation, state the shapes, differentiate one term and then assemble the vector expression. Verify on a small numerical case before generalizing.",
    "example": "# Chain rule through a scalar linear predictor and squared loss.\nx, y, w = 3, 5, 2\npred = w*x\nd_loss_d_pred = 2*(pred-y)\nd_pred_d_weight = x\nprint('Gradient:', d_loss_d_pred*d_pred_d_weight)",
    "exercises": [
      {
        "prompt": "Backprop for a 2-layer MLP.",
        "url": ""
      },
      {
        "prompt": "One transformer block (shapes at every step).",
        "url": ""
      },
      {
        "prompt": "XGBoost vs RF: objective, trees, parallelism, regularization.",
        "url": ""
      },
      {
        "prompt": "Bias-variance decomposition + where regularization enters.",
        "url": ""
      },
      {
        "prompt": "AUC vs F1 tradeoff with a concrete example.",
        "url": ""
      }
    ]
  },
  {
    "id": "lab-behavioral-process",
    "title": "Behavioral & process",
    "idea": "A defensible project story connects a constraint to your decision, evidence and a limitation. Distinguish your contribution from the team's work and quantify the outcome against a baseline.",
    "example": "# Quantify a project result. Distinguish absolute and relative change.\nbefore, after = 240, 180\nprint('Seconds saved per run:', before-after)\nprint('Relative reduction:', f'{1-after/before:.0%}')\n# Which measurement would you repeat before claiming this improvement?",
    "exercises": [
      {
        "prompt": "Write 10 STAR stories from your week logs; trim each to 2 minutes spoken.",
        "url": ""
      },
      {
        "prompt": "Pramp mock: 2 ML mocks + 1 DSA mock; record what broke each time.",
        "url": ""
      },
      {
        "prompt": "Salary/offer drill: one paragraph on your walk-away number and why.",
        "url": ""
      }
    ]
  }
];
const problemLinks = {
  "Two Sum": "https://leetcode.com/problems/two-sum/",
  "Contains Duplicate": "https://leetcode.com/problems/contains-duplicate/",
  "Valid Anagram": "https://leetcode.com/problems/valid-anagram/",
  "Group Anagrams": "https://leetcode.com/problems/group-anagrams/",
  "Top K Frequent Elements": "https://leetcode.com/problems/top-k-frequent-elements/",
  "Product of Array Except Self": "https://leetcode.com/problems/product-of-array-except-self/",
  "Valid Sudoku": "https://leetcode.com/problems/valid-sudoku/",
  "Encode and Decode Strings": "https://leetcode.com/problems/encode-and-decode-strings/",
  "Longest Consecutive Sequence": "https://leetcode.com/problems/longest-consecutive-sequence/",
  "Set Matrix Zeroes": "https://leetcode.com/problems/set-matrix-zeroes/",
  "Spiral Matrix": "https://leetcode.com/problems/spiral-matrix/",
  "Pascal's Triangle": "https://leetcode.com/problems/pascals-triangle/",
  "Two Sum II — Input Sorted": "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
  "3Sum": "https://leetcode.com/problems/3sum/",
  "Valid Palindrome": "https://leetcode.com/problems/valid-palindrome/",
  "Best Time to Buy and Sell Stock": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
  "Container With Most Water": "https://leetcode.com/problems/container-with-most-water/",
  "Longest Substring Without Repeating Characters": "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
  "Permutation in String": "https://leetcode.com/problems/permutation-in-string/",
  "Longest Repeating Character Replacement": "https://leetcode.com/problems/longest-repeating-character-replacement/",
  "Minimum Window Substring": "https://leetcode.com/problems/minimum-window-substring/",
  "Sliding Window Maximum": "https://leetcode.com/problems/sliding-window-maximum/",
  "Trapping Rain Water": "https://leetcode.com/problems/trapping-rain-water/",
  "Move Zeroes": "https://leetcode.com/problems/move-zeroes/",
  "Valid Parentheses": "https://leetcode.com/problems/valid-parentheses/",
  "Implement Queue using Stacks": "https://leetcode.com/problems/implement-queue-using-stacks/",
  "Min Stack": "https://leetcode.com/problems/min-stack/",
  "Evaluate Reverse Polish Notation": "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
  "Daily Temperatures": "https://leetcode.com/problems/daily-temperatures/",
  "Car Fleet": "https://leetcode.com/problems/car-fleet/",
  "Generate Parentheses": "https://leetcode.com/problems/generate-parentheses/",
  "Largest Rectangle in Histogram": "https://leetcode.com/problems/largest-rectangle-in-histogram/",
  "Reverse Linked List": "https://leetcode.com/problems/reverse-linked-list/",
  "Merge Two Sorted Lists": "https://leetcode.com/problems/merge-two-sorted-lists/",
  "Linked List Cycle": "https://leetcode.com/problems/linked-list-cycle/",
  "Remove Nth Node From End of List": "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
  "Linked List Cycle II": "https://leetcode.com/problems/linked-list-cycle-ii/",
  "Reorder List": "https://leetcode.com/problems/reorder-list/",
  "Merge K Sorted Lists": "https://leetcode.com/problems/merge-k-sorted-lists/",
  "LRU Cache": "https://leetcode.com/problems/lru-cache/",
  "Binary Search": "https://leetcode.com/problems/binary-search/",
  "Search a 2D Matrix": "https://leetcode.com/problems/search-a-2d-matrix/",
  "Koko Eating Bananas": "https://leetcode.com/problems/koko-eating-bananas/",
  "Capacity to Ship Packages Within D Days": "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/",
  "Find Minimum in Rotated Sorted Array": "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
  "Search in Rotated Sorted Array": "https://leetcode.com/problems/search-in-rotated-sorted-array/",
  "Time Based Key-Value Store": "https://leetcode.com/problems/time-based-key-value-store/",
  "Median of Two Sorted Arrays": "https://leetcode.com/problems/median-of-two-sorted-arrays/",
  "Invert Binary Tree": "https://leetcode.com/problems/invert-binary-tree/",
  "Maximum Depth of Binary Tree": "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
  "Same Tree": "https://leetcode.com/problems/same-tree/",
  "Subtree of Another Tree": "https://leetcode.com/problems/subtree-of-another-tree/",
  "Diameter of Binary Tree": "https://leetcode.com/problems/diameter-of-binary-tree/",
  "Balanced Binary Tree": "https://leetcode.com/problems/balanced-binary-tree/",
  "Binary Level Order Traversal": "https://leetcode.com/problems/binary-level-order-traversal/",
  "Binary Tree Right Side View": "https://leetcode.com/problems/binary-tree-right-side-view/",
  "Lowest Common Ancestor of a BST": "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
  "Kth Smallest Element in a BST": "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
  "Construct Binary Tree from Preorder and Inorder Traversal": "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
  "Binary Tree Maximum Path Sum": "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
  "Serialize and Deserialize Binary Tree": "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",
  "Kth Largest Element in an Array": "https://leetcode.com/problems/kth-largest-element-in-an-array/",
  "K Closest Points to Origin": "https://leetcode.com/problems/k-closest-points-to-origin/",
  "Kth Smallest Element in a Sorted Matrix": "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/",
  "Task Scheduler": "https://leetcode.com/problems/task-scheduler/",
  "Find Median from Data Stream": "https://leetcode.com/problems/find-median-from-data-stream/",
  "Number of Islands": "https://leetcode.com/problems/number-of-islands/",
  "Max Area of Island": "https://leetcode.com/problems/max-area-of-island/",
  "Clone Graph": "https://leetcode.com/problems/clone-graph/",
  "Pacific Atlantic Water Flow": "https://leetcode.com/problems/pacific-atlantic-water-flow/",
  "Surrounded Regions": "https://leetcode.com/problems/surrounded-regions/",
  "Course Schedule": "https://leetcode.com/problems/course-schedule/",
  "Course Schedule II": "https://leetcode.com/problems/course-schedule-ii/",
  "Graph Valid Tree": "https://leetcode.com/problems/graph-valid-tree/",
  "Word Ladder": "https://leetcode.com/problems/word-ladder/",
  "Reconstruct Itinerary": "https://leetcode.com/problems/reconstruct-itinerary/",
  "Climbing Stairs": "https://leetcode.com/problems/climbing-stairs/",
  "Min Cost Climbing Stairs": "https://leetcode.com/problems/min-cost-climbing-stairs/",
  "House Robber": "https://leetcode.com/problems/house-robber/",
  "House Robber II": "https://leetcode.com/problems/house-robber-ii/",
  "Longest Palindromic Substring": "https://leetcode.com/problems/longest-palindromic-substring/",
  "Palindromic Substrings": "https://leetcode.com/problems/palindromic-substrings/",
  "Decode Ways": "https://leetcode.com/problems/decode-ways/",
  "Maximum Product Subarray": "https://leetcode.com/problems/maximum-product-subarray/",
  "Coin Change": "https://leetcode.com/problems/coin-change/",
  "Word Break": "https://leetcode.com/problems/word-break/",
  "Unique Paths": "https://leetcode.com/problems/unique-paths/",
  "Partition Equal Subset Sum": "https://leetcode.com/problems/partition-equal-subset-sum/",
  "Longest Increasing Subsequence": "https://leetcode.com/problems/longest-increasing-subsequence/",
  "Maximum Subarray": "https://leetcode.com/problems/maximum-subarray/",
  "Jump Game": "https://leetcode.com/problems/jump-game/",
  "Jump Game II": "https://leetcode.com/problems/jump-game-ii/",
  "Insert Interval": "https://leetcode.com/problems/insert-interval/",
  "Merge Intervals": "https://leetcode.com/problems/merge-intervals/",
  "Meeting Rooms": "https://leetcode.com/problems/meeting-rooms/",
  "Meeting Rooms II": "https://leetcode.com/problems/meeting-rooms-ii/",
  "Non-overlapping Intervals": "https://leetcode.com/problems/non-overlapping-intervals/"
};
