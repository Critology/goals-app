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
  },
  {
    "id": "lab-broadcasting",
    "title": "NumPy broadcasting",
    "idea": "Predict the output before running this example.",
    "example": "row, offsets = [5, 9], [2, 4]\nprint([v-m for v,m in zip(row,offsets)])",
    "exercises": []
  },
  {
    "id": "lab-trees",
    "title": "Decision trees",
    "idea": "Predict the output before running this example.",
    "example": "for p in (0, 0.25, 0.5, 1):\n    print(p, 2*p*(1-p))",
    "exercises": []
  },
  {
    "id": "lab-training-loop",
    "title": "PyTorch training loop",
    "idea": "Predict the output before running this example.",
    "example": "weight, gradient, rate = 3, 2, 0.1\nprint(weight - rate*gradient)",
    "exercises": []
  },
  {
    "id": "lab-recurrence",
    "title": "Recurrent networks",
    "idea": "Predict the output before running this example.",
    "example": "h = 0\nfor x in [8, 0, 0]:\n    h = 0.5*h+x\n    print(h)",
    "exercises": []
  },
  {
    "id": "lab-transformer",
    "title": "Transformer blocks",
    "idea": "Predict the output before running this example.",
    "example": "x, delta = [1, 2], [-1, 4]\nprint([a+b for a,b in zip(x,delta)])",
    "exercises": []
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
const guidedReading = {
  "comprehensions": {
    "title": "Flatten a ragged register",
    "theory": "Read nested comprehension clauses from left to right, in the order you would write the loops. A filter can only see names introduced so far. Placing it after the outer loop skips entire groups, while placing it after the inner loop tests individual entries.",
    "trace": "Row 0 contributes Ada and Bo after trimming. Row 1 contributes nothing. Row 2 still has index 2 because enumeration happens before any filtering.",
    "prompt": "Return (row index, stripped name) pairs in encounter order. Drop whitespace-only names and retain duplicates. Use one comprehension.",
    "setup": "def register(rows):\n    return ...",
    "solution": "def register(rows):\n    return [(i, s.strip()) for i, row in enumerate(rows) for s in row if s.strip()]",
    "question": "Why would a dictionary keyed by name lose information?",
    "explanation": "The second Z overwrites the first. Use a list of pairs when every occurrence matters.",
    "example": "register([[' Ada ', 'Bo'], [], ['Li']])  →  [(0, 'Ada'), (0, 'Bo'), (2, 'Li')]",
    "predict": "register([[' ', 'Z'], ['Z']])",
    "expected": "[(0, 'Z'), (1, 'Z')]",
    "formula": null
  },
  "generators": {
    "title": "Read a stream in batches",
    "theory": "A generator can hold a partly filled batch between input reads. Yielding a list hands the caller a reference to it. Rebinding the buffer after each yield keeps earlier batches independent and limits working storage to one batch.",
    "trace": "With width 2 the buffer fills twice. The last item would be lost if the generator stopped as soon as the loop ended.",
    "prompt": "Write an inner generator that yields fresh lists of at most width elements. Collect them into a list for testing. Assume a positive width and read values only once.",
    "setup": "def batches(values, width):\n    return ...",
    "solution": "def batches(values, width):\n    def chunks():\n        buf = []\n        for value in values:\n            buf.append(value)\n            if len(buf) == width:\n                yield buf\n                buf = []\n        if buf:\n            yield buf\n    return list(chunks())",
    "question": "What changes if you replace buf = [] after yield with buf.clear()?",
    "explanation": "All retained references see the same list mutate. After an exact multiple of the width they all appear empty.",
    "example": "batches([1, 2, 3, 4, 5], 2)  →  [[1, 2], [3, 4], [5]]",
    "predict": "batches([1, 2], 1)",
    "expected": "[[1], [2]]",
    "formula": null
  },
  "decorators": {
    "title": "Cache expensive calls",
    "theory": "A decorator can allocate a dictionary once when it wraps a function. Every later call sees that same dictionary through a closure. A cache is safe here because squaring an integer always gives the same answer and integers can serve as dictionary keys.",
    "trace": "Calls for 2 and 3 miss. The last 2 hits the cache, so three results cost only two evaluations.",
    "prompt": "Write a local caching decorator for a one-argument square function. Return the results and the number of times the original function ran. Create a fresh cache per test.",
    "setup": "def cached_squares(values):\n    return ...",
    "solution": "def cached_squares(values):\n    from functools import wraps\n    calls = 0\n    def cache(fn):\n        seen = {}\n        @wraps(fn)\n        def wrapped(x):\n            if x not in seen:\n                seen[x] = fn(x)\n            return seen[x]\n        return wrapped\n    @cache\n    def square(x):\n        nonlocal calls\n        calls += 1\n        return x*x\n    return [square(x) for x in values], calls",
    "question": "Why would testing if seen.get(x) be unreliable?",
    "explanation": "Zero is a valid result but evaluates to false. Membership separates a cached zero from a missing key.",
    "example": "cached_squares([2, 3, 2])  →  ([4, 9, 4], 2)",
    "predict": "cached_squares([0, 0, -1])",
    "expected": "([0, 0, 1], 2)",
    "formula": null
  },
  "dataclasses": {
    "title": "Group immutable records",
    "theory": "A frozen dataclass with hashable fields can serve as a dictionary key. Equality and hashing use the field values by default. This lets two separate objects representing the same product and size share a total.",
    "trace": "The two S records compare equal and their quantities add to 5. The M record has a different size and forms its own group.",
    "prompt": "Define a frozen Key with product and size fields. Sum quantities by Key and return sorted (product, size, total) tuples.",
    "setup": "def stock(rows):\n    return ...",
    "solution": "def stock(rows):\n    from dataclasses import dataclass\n    @dataclass(frozen=True)\n    class Key:\n        product: str\n        size: str\n    totals = {}\n    for product, size, qty in rows:\n        key = Key(product, size)\n        totals[key] = totals.get(key, 0) + qty\n    return sorted((k.product, k.size, v) for k,v in totals.items())",
    "question": "Would frozen=True make a list field safe in a key?",
    "explanation": "Freezing prevents field reassignment. A list can still change in place and cannot be hashed.",
    "example": "stock([('tee', 'S', 2), ('tee', 'M', 1), ('tee', 'S', 3)])  →  [('tee', 'M', 1), ('tee', 'S', 5)]",
    "predict": "stock([('hat', 'M', 2), ('tee', 'M', 2)])",
    "expected": "[('hat', 'M', 2), ('tee', 'M', 2)]",
    "formula": null
  },
  "python-muscle-memory": {
    "title": "Build a score report",
    "theory": "Give each stage a single responsibility. Parse rows into records lazily, select passing records, then format the output. A decorator can add a count to the completed report without consuming the input a second time.",
    "trace": "Jo has 6 and fails. Sam reaches the inclusive cutoff. Lee also passes. Formatting happens after filtering, so the count is 2.",
    "prompt": "Use a dataclass, a generator, a comprehension and a decorator. Return (number passing, uppercase names) in input order for scores of at least 7.",
    "setup": "def report(rows):\n    return ...",
    "solution": "def report(rows):\n    from dataclasses import dataclass\n    from functools import wraps\n    @dataclass\n    class Result:\n        name: str\n        score: int\n    def counted(fn):\n        @wraps(fn)\n        def wrapper(records):\n            names = fn(records)\n            return len(names), names\n        return wrapper\n    @counted\n    def passing(records):\n        return [r.name.upper() for r in records if r.score >= 7]\n    return passing(Result(*row) for row in rows)",
    "question": "Where would you change the rule to count distinct names?",
    "explanation": "Deduplicate the formatted list before counting. list(dict.fromkeys(names)) preserves the order of first appearance.",
    "example": "report([('Jo', 6), ('Sam', 7), ('Lee', 9)])  →  (2, ['SAM', 'LEE'])",
    "predict": "report([('A', 7), ('A', 7)])",
    "expected": "(2, ['A', 'A'])",
    "formula": null
  },
  "week-01": {
    "title": "Separate rejects from zero sales",
    "theory": "A row count and a customer count answer different questions. Validate a row before adding its key to a set. Keep row numbers from the original stream so a rejected record can be located even after other rows are removed.",
    "trace": "Both A rows are valid, including the zero sale. The empty ID fails on line 3. Two accepted transactions belong to just one customer.",
    "prompt": "Given pairs of ID and amount strings, strip IDs and accept amounts convertible with int. Return distinct valid ID count, total amount and rejected line numbers starting at 1.",
    "setup": "def audit(rows):\n    return ...",
    "solution": "def audit(rows):\n    ids, total, rejects = set(), 0, []\n    for line, (key, raw) in enumerate(rows, 1):\n        try:\n            amount = int(raw)\n        except ValueError:\n            rejects.append(line)\n            continue\n        if not key.strip():\n            rejects.append(line)\n            continue\n        ids.add(key.strip())\n        total += amount\n    return len(ids), total, rejects",
    "question": "Why keep a negative amount?",
    "explanation": "A refund can be valid. Rejecting negatives is a business rule that would change net revenue.",
    "example": "audit([('A', '2'), (' A', '0'), ('', '5')])  →  (1, 2, [3])",
    "predict": "audit([('A', 'bad'), ('B', '-2'), (' ', '1')])",
    "expected": "(1, -2, [1, 3])",
    "formula": "N_{\\text{buyers}}=\\left|\\{\\,\\mathrm{id}_i : i\\text{ is valid}\\,\\}\\right|"
  },
  "week-02": {
    "title": "Repair a many-to-one join",
    "theory": "A customer can have many orders but each order should match at most one current profile. A repeated profile key multiplies order rows. A deterministic recency rule restores the intended relationship before joining.",
    "trace": "The A profile at time 3 beats time 1. Both A orders get the new label. The unknown customer stays in the output with a missing label.",
    "prompt": "Return one label per order ID in original order. Profiles are (ID, timestamp, label). Prefer the latest timestamp, keeping the first on ties. Use None for unknown IDs.",
    "setup": "def labels(orders, profiles):\n    return ...",
    "solution": "def labels(orders, profiles):\n    latest = {}\n    for key, t, label in profiles:\n        if key not in latest or t > latest[key][0]:\n            latest[key] = (t, label)\n    return [latest.get(key, (None, None))[1] for key in orders]",
    "question": "When could even the latest profile leak information?",
    "explanation": "A historical prediction may only use updates available at its cutoff. Select the most recent eligible profile for each order.",
    "example": "labels(['A', 'A', 'B'], [('A', 3, 'new'), ('A', 1, 'old')])  →  ['new', 'new', None]",
    "predict": "labels(['X'], [('X', 1, 'a'), ('X', 1, 'b')])",
    "expected": "['a']",
    "formula": "N_{\\text{inner join}}=\\sum_k n_{\\text{left}}(k)\\,n_{\\text{right}}(k)"
  },
  "week-03": {
    "title": "Explain a revenue change",
    "theory": "Revenue equals visits times conversion probability times price. Change one factor at a time, carrying the new value into the next step. This makes the intermediate differences add exactly to the total change before rounding.",
    "trace": "The extra 100 visits at 5% add 100 in revenue. Losing one percentage point across 1,100 visits costs 220. The net change is −120.",
    "prompt": "Hold price constant. Return the traffic contribution then the conversion contribution, rounded to two decimals. Rates are fractions.",
    "setup": "def bridge(old_n, new_n, old_rate, new_rate, price):\n    return ...",
    "solution": "def bridge(old_n, new_n, old_rate, new_rate, price):\n    traffic = (new_n-old_n)*old_rate*price\n    conversion = new_n*(new_rate-old_rate)*price\n    return round(traffic, 2), round(conversion, 2)",
    "question": "What if you change conversion first?",
    "explanation": "The interaction moves to traffic. In the first example conversion costs 200 and traffic adds 80. The net change stays −120.",
    "example": "bridge(1000, 1100, 0.05, 0.04, 20)  →  (100, -220)",
    "predict": "bridge(100, 80, 0.1, 0.2, 5)",
    "expected": "(-10, 40)",
    "formula": "\\Delta R=P\\left[(V_1-V_0)c_0+V_1(c_1-c_0)\\right]"
  },
  "week-04": {
    "title": "Compute one dense layer",
    "theory": "Each weight column defines a neuron. A row of features contributes to every column, then the bias shifts each column independently. Apply ReLU after adding bias because a negative dot product can still become positive.",
    "trace": "For [2, 1], the columns [1, −1] and [−2, 1] give 1 and −3. Bias [−2, 4] shifts these to −1 and 1. ReLU clips the first to zero.",
    "prompt": "Return the output rows of ReLU(XW + b) for compatible rectangular lists. Support an empty batch.",
    "setup": "def dense(X, W, b):\n    return ...",
    "solution": "def dense(X, W, b):\n    columns = list(zip(*W))\n    return [[max(0, sum(x*w for x,w in zip(row,col)) + bias)\n             for col,bias in zip(columns,b)] for row in X]",
    "question": "What fails if columns is just zip(*W)?",
    "explanation": "The first row exhausts the iterator. Materializing columns lets each subsequent row visit every neuron.",
    "example": "dense([[2, 1]], [[1, -2], [-1, 1]], [-2, 4])  →  [[0, 1]]",
    "predict": "dense([[1], [3]], [[2, -1]], [1, 2])",
    "expected": "[[3, 1], [7, 0]]",
    "formula": "H_{ij}=\\max\\left(0,\\ b_j+\\sum_k X_{ik}W_{kj}\\right)"
  },
  "week-05": {
    "title": "Backpropagate a binary loss",
    "theory": "For a logit z = wx + b the sigmoid gives probability p. Differentiating binary cross-entropy with respect to z cancels the sigmoid factors and leaves p − y. The chain rule multiplies this error by x for the weight and by 1 for the bias.",
    "trace": "At z = 0 the probability is 0.5. With y = 1 the error is −0.5. A feature of 4 makes the weight gradient −2.",
    "prompt": "Return (weight gradient, bias gradient) rounded to six decimals. Compute sigmoid without exponentiating a large positive number.",
    "setup": "def grad(x, y, w, b):\n    return ...",
    "solution": "def grad(x, y, w, b):\n    from math import exp\n    z = w*x+b\n    p = 1/(1+exp(-z)) if z >= 0 else exp(z)/(1+exp(z))\n    e = p-y\n    return round(e*x, 6), round(e, 6)",
    "question": "Why can the bias learn when x is zero?",
    "explanation": "Changing w has no effect on that row. Changing b still moves the logit by the full change in b.",
    "example": "grad(4, 1, 0, 0)  →  (-2, -0.5)",
    "predict": "grad(0, 0, 2, 1)",
    "expected": "(0, 0.731059)",
    "formula": "p=\\sigma(wx+b),\\qquad \\nabla_{w,b} L=\\big((p-y)x,\\ p-y\\big)"
  },
  "week-06": {
    "title": "Measure validation overlap",
    "theory": "If the deployment goal is to predict for new users, a validation user seen during training gives a memorizer an advantage. Measure overlap at both the row level and the user level because heavy users can dominate the former.",
    "trace": "Two of three validation rows belong to A. Only one of the two distinct validation users was seen in training.",
    "prompt": "Return (overlapping rows, overlapping distinct users) for two lists of user IDs.",
    "setup": "def overlap(train, valid):\n    return ...",
    "solution": "def overlap(train, valid):\n    known = set(train)\n    return sum(u in known for u in valid), len(known.intersection(valid))",
    "question": "When is a user split insufficient?",
    "explanation": "If the task predicts the future, a group split alone can still train on later events. Enforce time cutoffs as well.",
    "example": "overlap(['A', 'B'], ['A', 'A', 'C'])  →  (2, 1)",
    "predict": "overlap([1, 1], [2, 3])",
    "expected": "(0, 0)",
    "formula": "r_{\\text{seen}}=\\frac{1}{n}\\sum_{i=1}^{n}\\mathbf{1}\\{u_i\\in U_{\\text{train}}\\}"
  },
  "week-07": {
    "title": "Fit a residual stump",
    "theory": "Under squared error the best constant for a leaf is the mean residual there. A stump has two leaves. Shrinkage scales their corrections, allowing later trees to correct remaining errors.",
    "trace": "Residuals 10 and 30 average to 20 on the left. At a rate of 0.1 both predictions rise by 2. The right residual is −10, so its score falls by 1.",
    "prompt": "Rows contain (feature, prediction, truth). Split at feature ≤ cut. Add rate times each leaf’s mean residual to its predictions. Preserve order and round to four decimals.",
    "setup": "def boost(rows, cut, rate):\n    return ...",
    "solution": "def boost(rows, cut, rate):\n    from statistics import mean\n    groups = {}\n    for x,p,y in rows:\n        groups.setdefault(x <= cut, []).append(y-p)\n    delta = {k: rate*mean(v) for k,v in groups.items()}\n    return [round(p+delta[x <= cut],4) for x,p,y in rows]",
    "question": "How can a leaf stop improving with nonzero errors?",
    "explanation": "Positive and negative residuals can cancel. A different split may separate them and permit useful corrections.",
    "example": "boost([(1, 50, 60), (2, 50, 80), (4, 50, 40)], 2, 0.1)  →  [52, 52, 49]",
    "predict": "boost([(3, 4, 0), (1, 1, 5)], 0, 0.5)",
    "expected": "[4, 1]",
    "formula": "f_{\\text{new}}(x)=f(x)+\\eta\\,\\overline{(y-f)}_{\\text{leaf}(x)}"
  },
  "week-08": {
    "title": "Price the mistakes",
    "theory": "A threshold converts a score into an action. A false positive spends resources on the wrong case. A false negative misses a benefit. The cheapest policy can have lower accuracy if these costs differ.",
    "trace": "At 0.5 the score 0.6 triggers a false alarm costing 2. The missed positive at 0.4 costs 8. The correct decision at 0.9 adds nothing.",
    "prompt": "Given (score, binary label) pairs, predict positive at or above the threshold. Return total error cost.",
    "setup": "def cost(rows, threshold, fp, fn):\n    return ...",
    "solution": "def cost(rows, threshold, fp, fn):\n    return sum(fp if score >= threshold else fn\n               for score,y in rows if (score >= threshold) != y)",
    "question": "If scores are calibrated probabilities and correct decisions are free, when should you act?",
    "explanation": "Act when (1 − p) × fp ≤ p × fn. For costs 2 and 8 this gives p ≥ 0.2, assuming no capacity limit.",
    "example": "cost([(0.6, 0), (0.4, 1), (0.9, 1)], 0.5, 2, 8)  →  10",
    "predict": "cost([(0.5, 1), (0.5, 0)], 0.5, 1, 5)",
    "expected": "1",
    "formula": "C(t)=c_{\\mathrm{FP}}\\mathrm{FP}(t)+c_{\\mathrm{FN}}\\mathrm{FN}(t)"
  },
  "week-09": {
    "title": "Count false alarms across repeated looks",
    "theory": "One experiment can produce several small p-values. To estimate the chance of any false alarm, count each null experiment once. Repeated looks at cumulative data are dependent, so multiplying independent probabilities is generally inappropriate.",
    "trace": "Trial one crosses 0.05 early but ends above it. Trial two crosses at the end. Peeking flags two trials and a fixed horizon flags one.",
    "prompt": "Each nonempty row contains successive p-values from one null trial. Return counts for (any look, final look) using a strict p < alpha rule.",
    "setup": "def alarms(trials, alpha):\n    return ...",
    "solution": "def alarms(trials, alpha):\n    return (sum(min(t) < alpha for t in trials),\n            sum(t[-1] < alpha for t in trials))",
    "question": "Can the final count ever exceed the any-look count?",
    "explanation": "No. The final look belongs to the set of all looks. Use a prespecified horizon or a sequentially valid decision rule.",
    "example": "alarms([[0.03, 0.12], [0.2, 0.04]], 0.05)  →  (2, 1)",
    "predict": "alarms([[0.05, 0.05], [0.01, 0.01]], 0.05)",
    "expected": "(1, 1)",
    "formula": "P\\!\\left(\\min_{1\\le t\\le T}p_t<\\alpha\\right)\\ge P(p_T<\\alpha)"
  },
  "week-10": {
    "title": "Test a causal mask",
    "theory": "An attention row can only mix allowed values. With equal visible logits all visible positions receive equal weight. The causal output is then a prefix mean, a convenient test of whether any future token leaks into earlier outputs.",
    "trace": "At index 0 only 2 is visible. At index 1 average 2 and 4. The last output averages all three values to get 5.",
    "prompt": "Compute the inclusive prefix mean at every position in one pass. Return a list of numbers.",
    "setup": "def masked(values):\n    return ...",
    "solution": "def masked(values):\n    total, out = 0, []\n    for i,v in enumerate(values,1):\n        total += v\n        out.append(total/i)\n    return out",
    "question": "Why would setting forbidden logits to zero fail?",
    "explanation": "Softmax gives a zero logit positive mass because exp(0) = 1. Exclude forbidden entries before normalization or use negative infinity.",
    "example": "masked([2, 4, 9])  →  [2, 3, 5]",
    "predict": "masked([2, 4, 99])",
    "expected": "[2, 3, 35]",
    "formula": "h_t=\\frac{1}{t}\\sum_{i=1}^{t}v_i"
  },
  "week-11": {
    "title": "Locate missing recommendations",
    "theory": "Ranking can only reorder retrieved items. Count relevant items that never reached the candidate list separately from relevant candidates that fell below the display cutoff. The two sets are disjoint.",
    "trace": "Item c was never retrieved. Item b was retrieved but ranked third, outside the two visible slots. Only a reaches the user.",
    "prompt": "Given relevant IDs, a full ranked candidate list and k ≥ 0, return sorted lists of retrieval misses and ranking misses.",
    "setup": "def misses(relevant, ranked, k):\n    return ...",
    "solution": "def misses(relevant, ranked, k):\n    wanted = set(relevant)\n    available = wanted.intersection(ranked)\n    return sorted(wanted-available), sorted(available.difference(ranked[:k]))",
    "question": "Could a better ranker recover c?",
    "explanation": "Only if retrieval first includes it. Even a perfect reranker can show at most min(k, number of relevant candidates) hits.",
    "example": "misses(['a', 'b', 'c'], ['a', 'x', 'b'], 2)  →  (['c'], ['b'])",
    "predict": "misses([1, 2], [2, 1], 0)",
    "expected": "([], [1, 2])",
    "formula": "M_{\\text{retrieval}}=R\\setminus C,\\qquad M_{\\text{ranking}}=(R\\cap C)\\setminus C_{1:k}"
  },
  "week-12": {
    "title": "Track signal through diffusion",
    "theory": "A forward noise step mixes a clean value with independent standard normal noise. Give the signal weight √a and the noise weight √(1 − a). Their squared weights add to one, preserving variance for independent unit-variance inputs.",
    "trace": "For a = 0.25 the signal 4 contributes 2. Symmetric noise draws −1 and 1 cancel in the mean, so the two noisy samples average to 2.",
    "prompt": "Return the mean noisy value for a fixed signal, a in [0,1] and a nonempty list of noise draws. Round to six decimals.",
    "setup": "def noisy_mean(signal, a, draws):\n    return ...",
    "solution": "def noisy_mean(signal, a, draws):\n    from math import sqrt\n    from statistics import mean\n    return round(mean(sqrt(a)*signal+sqrt(1-a)*z for z in draws),6)",
    "question": "Does a noisy sample mean always equal √a times the signal?",
    "explanation": "Only if the weighted sample noise averages to zero. With random draws the equality generally holds in expectation.",
    "example": "noisy_mean(4, 0.25, [-1, 1])  →  2",
    "predict": "noisy_mean(3, 0, [1, 2, 3])",
    "expected": "2",
    "formula": "x_t=\\sqrt{a}\\,x_0+\\sqrt{1-a}\\,\\varepsilon,\\qquad \\mathbb{E}[x_t\\mid x_0]=\\sqrt{a}\\,x_0"
  },
  "week-13": {
    "title": "Diagnose a retrieval failure",
    "theory": "Keep the question fixed and replace retrieved context with verified evidence. A correct answer under this intervention suggests a context problem. If even the verified context fails, investigate the reader, prompt or grading rule.",
    "trace": "The baseline is wrong and the oracle attempt succeeds. The model can use the right evidence, so inspect what retrieval actually supplied.",
    "prompt": "Given answerability, whether the normal response was correct (including abstentions), and correctness with oracle context, return ok, abstention, context or reader. Prioritize a correct normal response.",
    "setup": "def diagnose(answerable, correct, oracle):\n    return ...",
    "solution": "def diagnose(answerable, correct, oracle):\n    if correct:\n        return 'ok'\n    if not answerable:\n        return 'abstention'\n    return 'context' if oracle else 'reader'",
    "question": "Does oracle success prove the retriever missed the right document?",
    "explanation": "No. Extra distracting passages or truncation can also explain the difference. Inspect the final prompt as well as document IDs.",
    "example": "diagnose(True, False, True)  →  'context'",
    "predict": "diagnose(False, False, True)",
    "expected": "'abstention'",
    "formula": "\\Delta_{\\text{context}}=\\mathrm{accuracy}_{\\text{oracle}}-\\mathrm{accuracy}_{\\text{retrieved}}"
  },
  "week-14": {
    "title": "Replay pages out of order",
    "theory": "A retry can deliver an old event after a newer correction. Store the greatest accepted revision per ID. An equal revision is a duplicate here because the source guarantees identical payloads for a given ID and revision.",
    "trace": "Revision 2 sets A to 9. A delayed revision 1 cannot replace it. The repeated page leaves B at 4, for a total of 13.",
    "prompt": "Pages contain (event ID, revision, value) tuples. Return the sum of the newest values after all pages.",
    "setup": "def replay(pages):\n    return ...",
    "solution": "def replay(pages):\n    seen = {}\n    for page in pages:\n        for key, rev, value in page:\n            if key not in seen or rev > seen[key][0]:\n                seen[key] = rev, value\n    return sum(v for r,v in seen.values())",
    "question": "What if equal revisions contain different values?",
    "explanation": "Quarantine the conflict or use an explicit tie rule. First arrival alone makes results depend on replay order.",
    "example": "replay([[('A', 2, 9)], [('A', 1, 5), ('B', 1, 4)], [('B', 1, 4)]])  →  13",
    "predict": "replay([[('x', 1, 7)], [], [('x', 2, 0)]])",
    "expected": "0",
    "formula": "F(F(S,D),D)=F(S,D)"
  },
  "week-15": {
    "title": "Check meaning at the service boundary",
    "theory": "A value can parse successfully while using the wrong units. Treat units and allowed ranges as part of the prediction contract. Python also treats booleans as integers in many operations, which matters when validating JSON flags.",
    "trace": "The request declares cents and provides the integer 125. Convert once at the boundary to 1.25 dollars.",
    "prompt": "Return dollars only for a nonnegative integer amount with unit 'cent'. Return None for missing or invalid fields, including booleans.",
    "setup": "def amount(payload):\n    return ...",
    "solution": "def amount(payload):\n    v = payload.get('amount')\n    if payload.get('unit') == 'cent' and type(v) is int and v >= 0:\n        return v / 100\n    return None",
    "question": "Can the contract detect an upstream producer that labels dollars as cents?",
    "explanation": "The request can look valid. Compare distributions and verify known transactions end to end to catch that unit shift.",
    "example": "amount({'amount': 125, 'unit': 'cent'})  →  1.25",
    "predict": "amount({'amount': True, 'unit': 'cent'})",
    "expected": "None",
    "formula": "\\text{dollars}=\\frac{\\text{cents}}{100}"
  },
  "week-16": {
    "title": "Set a budgeted baseline",
    "theory": "With only k reviews available, the relevant comparison is how many useful cases each policy finds in those k slots. A simple rule using one available feature makes a reproducible baseline. Break ties before looking at labels.",
    "trace": "Scores of 8 tie for the first two slots. Their labels are 0 and 1, so only one of the two reviews pays off.",
    "prompt": "Given (score, binary label) rows, return hits among the k highest scores. Preserve original order on ties. Assume k ≥ 0.",
    "setup": "def baseline(rows, k):\n    return ...",
    "solution": "def baseline(rows, k):\n    ranked = sorted(rows, key=lambda row: -row[0])\n    return sum(y for s,y in ranked[:k])",
    "question": "Why would sorting the tuples in reverse bias this metric?",
    "explanation": "The label becomes a secondary key. Positive labels win ties using information unavailable when ranking real cases.",
    "example": "baseline([(8, 0), (7, 1), (8, 1)], 2)  →  1",
    "predict": "baseline([(8, 0), (8, 1)], 1)",
    "expected": "0",
    "formula": "\\mathrm{hits}@k=\\sum_{i=1}^{\\min(k,n)} y_{(i)}"
  },
  "week-17": {
    "title": "Catch selection leakage",
    "theory": "Selecting a feature is part of fitting. If you choose it using validation labels, evaluation rewards chance agreement. Freeze the choice on training rows, then score that feature unchanged on held-out rows.",
    "trace": "The first column matches both training labels. On validation it misses both. The second feature would look perfect if chosen after viewing validation.",
    "prompt": "Rows contain (binary feature list, label). Pick the feature with most training matches, preferring the lowest index. Return (index, validation matches). Training has at least one row and one feature.",
    "setup": "def select_feature(train, valid):\n    return ...",
    "solution": "def select_feature(train, valid):\n    def hits(j):\n        return sum(x[j] == y for x,y in train)\n    j = max(range(len(train[0][0])), key=hits)\n    return j, sum(x[j] == y for x,y in valid)",
    "question": "What should change between cross-validation folds?",
    "explanation": "Repeat feature selection inside each training fold. Different folds may select different features, which reveals instability.",
    "example": "select_feature([([1, 0], 1), ([0, 1], 0)], [([0, 1], 1), ([1, 0], 0)])  →  (0, 0)",
    "predict": "select_feature([([1, 1], 1)], [([1, 0], 1)])",
    "expected": "(0, 1)",
    "formula": "j^*=\\arg\\max_j\\sum_{i\\in\\text{train}}\\mathbf{1}\\{x_{ij}=y_i\\}"
  },
  "week-18": {
    "title": "Specify a rollback rule",
    "theory": "An error rate based on a handful of requests can swing wildly. Choose a minimum sample size and a tolerance before rollout. Compare candidate and baseline on equivalent traffic and report insufficient evidence separately.",
    "trace": "The old error rate is 2% and the candidate reaches 6%. The four percentage point gap exceeds a two point tolerance, so roll back.",
    "prompt": "Both versions serve n requests each. Return wait below 100 requests per version, rollback if the error rate rises by more than two percentage points, otherwise hold.",
    "setup": "def decision(old_errors, new_errors, n):\n    return ...",
    "solution": "def decision(old_errors, new_errors, n):\n    if n < 100:\n        return 'wait'\n    return 'rollback' if 100*(new_errors-old_errors) > 2*n else 'hold'",
    "question": "Does hold establish that the models are equivalent?",
    "explanation": "No. This is an operational alarm rule. Establishing equivalence requires uncertainty estimates and a prespecified margin.",
    "example": "decision(2, 6, 100)  →  'rollback'",
    "predict": "decision(4, 8, 200)",
    "expected": "'hold'",
    "formula": "n\\ge100\\quad\\text{and}\\quad\\frac{e_{\\text{new}}-e_{\\text{old}}}{n}>0.02"
  },
  "week-19": {
    "title": "Define precision before computing it",
    "theory": "Two plausible denominators are the requested number of slots and the number filled. A fixed denominator penalizes empty slots. Deduplicate items before taking the first k so repeats cannot earn credit twice.",
    "trace": "With three slots, a appears twice and b appears once. Only a is relevant. After removing duplicates there is one hit and one empty slot, for precision 1/3.",
    "prompt": "Return fixed-slot precision for k > 0 rounded to four decimals. Keep the first occurrence of each ranked ID.",
    "setup": "def precision(ranked, relevant, k):\n    return ...",
    "solution": "def precision(ranked, relevant, k):\n    unique = list(dict.fromkeys(ranked))\n    return round(len(set(unique[:k]).intersection(relevant))/k,4)",
    "question": "How would a filled-slot denominator change the first score?",
    "explanation": "There are two distinct displayed results, so the same one hit scores 1/2. Agree on the empty-list convention too.",
    "example": "precision(['a', 'a', 'b'], ['a'], 3)  →  0.3333",
    "predict": "precision([1, 1, 2], [1, 2], 2)",
    "expected": "1",
    "formula": "\\mathrm{Precision}@k=\\frac{|R\\cap C_{1:k}|}{k}"
  },
  "week-20": {
    "title": "Rebuild a published metric",
    "theory": "An aggregate conversion rate weights each group by exposure. An unweighted average answers a different question about a typical group. Preserve raw counts so reviewers can reconstruct the denominator.",
    "trace": "One sale in two visits and nine in ninety-eight produce ten sales per hundred visits. Averaging the two percentages would overrepresent the tiny group.",
    "prompt": "Given (sales, visits) pairs, return the overall conversion percentage rounded to two decimals or None for zero visits.",
    "setup": "def conversion(groups):\n    return ...",
    "solution": "def conversion(groups):\n    visits = sum(n for s,n in groups)\n    return round(100*sum(s for s,n in groups)/visits,2) if visits else None",
    "question": "What must accompany the number in a portfolio?",
    "explanation": "Record the data version, time window, inclusion rule, numerator and denominator. An unchanged rounded percentage can conceal changed counts.",
    "example": "conversion([(1, 2), (9, 98)])  →  10",
    "predict": "conversion([(1, 3), (0, 0)])",
    "expected": "33.33",
    "formula": "\\mathrm{conversion}=\\frac{\\sum_i \\mathrm{sales}_i}{\\sum_i \\mathrm{visits}_i}\\times100\\%"
  },
  "dsa-01": {
    "title": "Find the first completing pair",
    "theory": "Before processing index j, the map stores the earliest index of every value strictly to its left. Look up the complement before inserting the current value. That order prevents pairing an item with itself.",
    "trace": "At 2 the map is empty. At 7 there is no −3. The next 2 finds the first 2 at index 0 and completes the pair.",
    "prompt": "Return the first pair of indices that sums to target, preferring the earliest right index then the earliest left. Return None if absent.",
    "setup": "def pair(values, target):\n    return ...",
    "solution": "def pair(values, target):\n    seen = {}\n    for j,x in enumerate(values):\n        if target-x in seen:\n            return seen[target-x], j\n        seen.setdefault(x, j)\n    return None",
    "question": "What does setdefault protect?",
    "explanation": "It preserves the oldest index on duplicates. Expected time and extra space are linear with ordinary hash table behavior.",
    "example": "pair([2, 7, 2], 4)  →  (0, 2)",
    "predict": "pair([1, 1, 3], 4)",
    "expected": "(0, 2)",
    "formula": "x_i=t-x_j,\\quad i<j"
  },
  "dsa-02": {
    "title": "Multiply around a missing position",
    "theory": "Store the product strictly to the left of each slot. A reverse pass maintains the product strictly to its right. Multiplying them excludes exactly one factor without ever dividing by zero.",
    "trace": "Left products are [1, 2, 0]. Right products are [0, 4, 1]. Only the middle position avoids the zero.",
    "prompt": "Return all products except self without division. Use the result list and constant additional space. The empty product is 1.",
    "setup": "def products(xs):\n    return ...",
    "solution": "def products(xs):\n    out, left = [], 1\n    for x in xs:\n        out.append(left)\n        left *= x\n    right = 1\n    for i in reversed(range(len(xs))):\n        out[i] *= right\n        right *= xs[i]\n    return out",
    "question": "Why update right after writing the result?",
    "explanation": "Updating first includes the very factor being excluded. Two full passes take linear time.",
    "example": "products([2, 0, 4])  →  [0, 8, 0]",
    "predict": "products([0, 3, 0])",
    "expected": "[0, 0, 0]",
    "formula": "y_i=\\left(\\prod_{j<i}x_j\\right)\\left(\\prod_{j>i}x_j\\right)"
  },
  "dsa-03": {
    "title": "Discard an endpoint safely",
    "theory": "In sorted data the largest partner for the left value is at the right boundary. If their sum falls short, every smaller partner fails too. The reverse argument eliminates the right value when the sum is too large.",
    "trace": "1 + 9 overshoots 8. Drop 9. Now 1 + 5 falls short, so drop 1. The remaining 3 + 5 matches.",
    "prompt": "Return whether two distinct positions in a sorted list sum to target. Use constant extra space.",
    "setup": "def has_pair(xs, target):\n    return ...",
    "solution": "def has_pair(xs, target):\n    i,j = 0,len(xs)-1\n    while i < j:\n        s = xs[i]+xs[j]\n        if s == target:\n            return True\n        if s < target:\n            i += 1\n        else:\n            j -= 1\n    return False",
    "question": "What breaks if the list is unsorted?",
    "explanation": "In [1, 9, 2] with target 10 the endpoint sum is too small, yet discarding 1 destroys the solution. Sortedness justifies every elimination.",
    "example": "has_pair([1, 3, 5, 9], 8)  →  True",
    "predict": "has_pair([4], 8)",
    "expected": "False",
    "formula": "x_l+x_r<t \\implies x_l+x_j<t\\quad(l<j\\le r)"
  },
  "dsa-04": {
    "title": "Keep a unique window",
    "theory": "Store the last index of each character. On a repeat inside the active window, move the left boundary one step beyond the earlier occurrence. Occurrences already outside the window must never move it backward.",
    "trace": "The prefix abc reaches length 3. The second b advances the start to index 2, leaving cb. The best length remains 3.",
    "prompt": "Return the maximum length of a substring without repeats in one scan.",
    "setup": "def longest(text):\n    return ...",
    "solution": "def longest(text):\n    last, left, best = {}, 0, 0\n    for i,ch in enumerate(text):\n        left = max(left, last.get(ch,-1)+1)\n        last[ch] = i\n        best = max(best, i-left+1)\n    return best",
    "question": "Why is abba a useful test?",
    "explanation": "After the second b the window starts at 2. The old a at 0 must not move it to 1 and admit both b characters.",
    "example": "longest('abcb')  →  3",
    "predict": "longest('abba')",
    "expected": "2",
    "formula": "l\\gets\\max(l,\\mathrm{last}[s_i]+1)"
  },
  "dsa-05": {
    "title": "Make a queue from two stacks",
    "theory": "New arrivals push onto an input stack. Reversing it once puts the oldest arrival on top of the output stack. Leave that output alone until empty so later arrivals cannot jump the queue.",
    "trace": "After A and B arrive, transfer B then A. Pop A. C arrives while B is waiting, so the next pop must still return B.",
    "prompt": "Strings are arrivals and None requests a removal. Return the removed items in order. Record None on underflow.",
    "setup": "def queue(ops):\n    return ...",
    "solution": "def queue(ops):\n    incoming, outgoing, removed = [], [], []\n    for op in ops:\n        if op is not None:\n            incoming.append(op)\n            continue\n        if not outgoing:\n            while incoming:\n                outgoing.append(incoming.pop())\n        removed.append(outgoing.pop() if outgoing else None)\n    return removed",
    "question": "How can one expensive transfer still permit constant amortized work?",
    "explanation": "Each item crosses stacks at most once. Across all operations, pushes, transfers and pops grow linearly.",
    "example": "queue(['A', 'B', None, 'C', None])  →  ['A', 'B']",
    "predict": "queue([None, 'X', None, None])",
    "expected": "[None, 'X', None]",
    "formula": "T(n)=O(n),\\qquad T_{\\text{amortized}}=O(1)"
  },
  "dsa-06": {
    "title": "Resolve waiting days",
    "theory": "Keep a stack of indices whose warmer day has yet to arrive. Their temperatures are nonincreasing from bottom to top. A strictly warmer reading resolves every cooler index exposed at the top.",
    "trace": "72 pops index 1 after one day, then index 0 after two. The last day remains unresolved.",
    "prompt": "Return days until a strictly warmer temperature for each day, using zero when absent.",
    "setup": "def waits(temps):\n    return ...",
    "solution": "def waits(temps):\n    pending, result = [], [0]*len(temps)\n    for i,t in enumerate(temps):\n        while pending and temps[pending[-1]] < t:\n            j = pending.pop()\n            result[j] = i-j\n        pending.append(i)\n    return result",
    "question": "Does the nested loop make this quadratic?",
    "explanation": "Every index is pushed once and popped at most once. The total stack work is linear.",
    "example": "waits([70, 68, 72])  →  [2, 1, 0]",
    "predict": "waits([7, 7, 8])",
    "expected": "[2, 1, 0]",
    "formula": "w_i=\\min\\{j-i:j>i,\\ T_j>T_i\\}\\quad\\text{if a warmer day exists}"
  },
  "dsa-07": {
    "title": "Detect a loop with two speeds",
    "theory": "Represent each node by an index pointing to its successor. Once both pointers enter a cycle, the faster pointer gains one position per tick modulo the cycle length. In a finite acyclic list it reaches the end.",
    "trace": "From 0 the first tick ends at 1 and 2. The next ends at 2 and 2 because 2 links back to 1.",
    "prompt": "Start at index 0 in a nonempty successor list. Each entry is a valid index or None. Detect a reachable cycle using constant space.",
    "setup": "def cyclic(nxt):\n    return ...",
    "solution": "def cyclic(nxt):\n    slow = fast = 0\n    while fast is not None and nxt[fast] is not None:\n        slow = nxt[slow]\n        fast = nxt[nxt[fast]]\n        if slow == fast:\n            return True\n    return False",
    "question": "Why compare only after moving?",
    "explanation": "Both pointers start together even without a cycle. Equality after advancing proves a repeated node on the path.",
    "example": "cyclic([1, 2, 1])  →  True",
    "predict": "cyclic([None, 1])",
    "expected": "False",
    "formula": "\\Delta_{t+1}=(\\Delta_t+1)\\bmod L"
  },
  "dsa-08": {
    "title": "Locate the first eligible value",
    "theory": "In a half-open search, every position before lo is too small and every valid index at or beyond hi is large enough. A matching midpoint can be the first match, so keep it as a possible answer by moving hi to mid.",
    "trace": "Start with [0, 4). Midpoints 2 and 1 both hold 5 and lower hi. At index 0 the value 2 raises lo to 1.",
    "prompt": "Return the first index with value at least target in sorted xs, or len(xs) if none. Implement the loop yourself.",
    "setup": "def lower(xs, target):\n    return ...",
    "solution": "def lower(xs, target):\n    lo,hi = 0,len(xs)\n    while lo < hi:\n        mid = (lo+hi)//2\n        if xs[mid] < target:\n            lo = mid+1\n        else:\n            hi = mid\n    return lo",
    "question": "Why use mid + 1 in the small branch?",
    "explanation": "The midpoint has already failed. Keeping it can stall a one-element interval forever. Halving gives logarithmic time.",
    "example": "lower([2, 5, 5, 8], 5)  →  1",
    "predict": "lower([1, 4], 5)",
    "expected": "2",
    "formula": "m=\\left\\lfloor\\frac{\\ell+r}{2}\\right\\rfloor"
  },
  "dsa-09": {
    "title": "Search shipping capacity",
    "theory": "At a fixed capacity, taking the longest feasible prefix each day minimizes the number of days for positive weights in fixed order. More capacity can never invalidate a schedule, so feasibility switches from false to true only once.",
    "trace": "Capacity 5 needs three days for [1, 2], [3], [4]. Capacity 6 ships [1, 2, 3] then [4]. Six is the first feasible capacity.",
    "prompt": "Return the minimum integer capacity to ship a nonempty list of positive weights within days ≥ 1 without reordering.",
    "setup": "def capacity(weights, days):\n    return ...",
    "solution": "def capacity(weights, days):\n    lo,hi = max(weights),sum(weights)\n    while lo < hi:\n        mid = (lo+hi)//2\n        used, load = 1, 0\n        for w in weights:\n            if load+w > mid:\n                used += 1\n                load = 0\n            load += w\n        if used <= days:\n            hi = mid\n        else:\n            lo = mid+1\n    return lo",
    "question": "Why start at the largest weight?",
    "explanation": "Every package must fit on its own. The sum is a feasible upper bound because it ships everything in one day.",
    "example": "capacity([1, 2, 3, 4], 2)  →  6",
    "predict": "capacity([5, 1, 5], 3)",
    "expected": "5",
    "formula": "\\max_i w_i\\le C^*\\le\\sum_i w_i"
  },
  "dsa-10": {
    "title": "Traverse by levels",
    "theory": "A first-in first-out queue holds the current frontier. Capture its length before processing a level. The children appended during that pass belong to the next level.",
    "trace": "R adds A and B. Processing both appends C from A and nothing from B. C forms the last level alone.",
    "prompt": "Return lists of nodes grouped by depth for a tree given as a parent-to-children dictionary. Missing keys are leaves. None denotes an empty root.",
    "setup": "def levels(tree, root):\n    return ...",
    "solution": "def levels(tree, root):\n    from collections import deque\n    q = deque([] if root is None else [root])\n    out = []\n    while q:\n        row = []\n        for _ in range(len(q)):\n            v = q.popleft()\n            row.append(v)\n            q.extend(tree.get(v, []))\n        out.append(row)\n    return out",
    "question": "How large can the queue grow?",
    "explanation": "It contains parts of adjacent levels, so space scales with maximum width, excluding the output. Each node is processed once.",
    "example": "levels({'R': ['A', 'B'], 'A': ['C']}, 'R')  →  [['R'], ['A', 'B'], ['C']]",
    "predict": "levels({}, 0)",
    "expected": "[[0]]",
    "formula": "T=O(n),\\qquad S_{\\text{queue}}=O(\\text{width})"
  },
  "dsa-11": {
    "title": "Select a BST rank",
    "theory": "An inorder traversal visits smaller keys, the current key and larger keys in that order. A stack models the return path after descending left. Stop as soon as the requested rank is reached.",
    "trace": "Push 5 then 2. Popping 2 consumes rank 1. Popping 5 consumes rank 2 before the right subtree is visited.",
    "prompt": "Nodes are (key, left, right) tuples or None. Return the kth smallest key for positive k, or None if absent. Use an iterative traversal.",
    "setup": "def kth(root, k):\n    return ...",
    "solution": "def kth(root, k):\n    stack = []\n    while root or stack:\n        while root:\n            stack.append(root)\n            root = root[1]\n        value, _, root = stack.pop()\n        k -= 1\n        if k == 0:\n            return value\n    return None",
    "question": "What controls extra memory?",
    "explanation": "The longest active ancestor path. A skewed tree can require linear stack space, while a balanced tree needs logarithmic space.",
    "example": "kth((5, (2, None, None), (8, None, None)), 2)  →  5",
    "predict": "kth((3, None, (4, None, None)), 2)",
    "expected": "4",
    "formula": "T=O(h+k),\\qquad S=O(h)"
  },
  "dsa-12": {
    "title": "Maintain a streaming top k",
    "theory": "A min-heap of the largest k observations puts the weakest survivor at its root. Push each arrival and evict the smallest whenever the size exceeds k. Equal observations count separately.",
    "trace": "4 and 9 fill the heap. Inserting 7 evicts 4, leaving 7 as the second largest value.",
    "prompt": "Return the kth largest observation for positive k or None if the stream ends too early. Keep at most k survivors.",
    "setup": "def top(values, k):\n    return ...",
    "solution": "def top(values, k):\n    from heapq import heappush, heappop\n    heap = []\n    for x in values:\n        heappush(heap, x)\n        if len(heap) > k:\n            heappop(heap)\n    return heap[0] if len(heap) == k else None",
    "question": "Why not a max-heap of survivors?",
    "explanation": "It exposes the best item. The eviction rule needs the smallest retained item. Each update takes at most logarithmic time in the heap size.",
    "example": "top([4, 9, 7], 2)  →  7",
    "predict": "top([5, 5, 2], 2)",
    "expected": "5",
    "formula": "T=O(n\\log(k+1)),\\quad S=O(k)"
  },
  "dsa-13": {
    "title": "Count simultaneous meetings",
    "theory": "A start consumes a room and an end releases it. For half-open intervals the room is available at the exact end time. Process releases before arrivals at equal timestamps.",
    "trace": "At time 3 the first meeting releases its room and the second immediately reuses it. The running count never exceeds one.",
    "prompt": "Return the peak number of active meetings for (start, end) pairs with start < end.",
    "setup": "def rooms(intervals):\n    return ...",
    "solution": "def rooms(intervals):\n    events = [(a,1) for a,b in intervals] + [(b,-1) for a,b in intervals]\n    active = peak = 0\n    for t,delta in sorted(events):\n        active += delta\n        peak = max(active, peak)\n    return peak",
    "question": "What changes for closed intervals?",
    "explanation": "Starts precede ends at a tie. The first example would need two rooms at time 3.",
    "example": "rooms([(1, 3), (3, 5)])  →  1",
    "predict": "rooms([(1, 5), (2, 3), (3, 4)])",
    "expected": "2",
    "formula": "\\text{rooms}=\\max_t\\sum_i\\mathbf{1}\\{s_i\\le t<e_i\\}"
  },
  "dsa-14": {
    "title": "Schedule the most talks",
    "theory": "Choose the earliest finishing compatible talk. Replacing the first talk of an optimal schedule with this one leaves at least as much time for everything that followed. Repeating the exchange proves optimality for equal rewards.",
    "trace": "Taking [1, 6) fills the day. Taking [2, 3) first leaves room for [3, 5), giving two talks.",
    "prompt": "Return the maximum count of nonoverlapping positive-length intervals. Touching endpoints are allowed.",
    "setup": "def schedule(talks):\n    return ...",
    "solution": "def schedule(talks):\n    count, end = 0, None\n    for a,b in sorted(talks, key=lambda t:t[1]):\n        if end is None or a >= end:\n            count += 1\n            end = b\n    return count",
    "question": "Does this maximize ticket revenue?",
    "explanation": "No. If the long talk pays 10 and each short talk pays 1, the earliest-finish schedule earns only 2. Weighted scheduling needs a different objective.",
    "example": "schedule([(1, 6), (2, 3), (3, 5)])  →  2",
    "predict": "schedule([(-3, 0), (0, 1), (0, 1)])",
    "expected": "2",
    "formula": "i^*=\\arg\\min_{i:s_i\\ge e_{\\text{last}}}e_i"
  },
  "dsa-15": {
    "title": "Find the shortest hop count",
    "theory": "With unit-cost edges, breadth-first search visits nodes in layers of increasing distance. The first discovery fixes a shortest distance. Marking nodes immediately prevents two parents from adding the same child.",
    "trace": "A reaches B and C in one hop. Both reach D, but only the first discovery queues D at distance two.",
    "prompt": "Given a directed adjacency dictionary, return the minimum hops from start to goal, or None when unreachable. Missing keys have no outgoing edges.",
    "setup": "def hops(graph, start, goal):\n    return ...",
    "solution": "def hops(graph, start, goal):\n    from collections import deque\n    q, seen = deque([(start,0)]), {start}\n    while q:\n        v,d = q.popleft()\n        if v == goal:\n            return d\n        for u in graph.get(v, []):\n            if u not in seen:\n                seen.add(u)\n                q.append((u,d+1))\n    return None",
    "question": "Why does this fail for unequal costs?",
    "explanation": "A direct edge can cost more than two small edges. The queue orders paths by edge count, regardless of accumulated cost.",
    "example": "hops({'A': ['B', 'C'], 'B': ['D'], 'C': ['D']}, 'A', 'D')  →  2",
    "predict": "hops({1: [2], 2: [1]}, 1, 3)",
    "expected": "None",
    "formula": "d(v)=d(u)+1\\quad\\text{on first discovery from }u"
  },
  "dsa-16": {
    "title": "Decide if prerequisites can finish",
    "theory": "Indegree counts unmet prerequisites. Remove a ready vertex and decrement the counts of its dependents. If every remaining vertex still depends on another remaining vertex, following dependencies must eventually repeat a vertex.",
    "trace": "Task 0 unlocks 1 and 2. Removing both unlocks 3. All four can finish.",
    "prompt": "Tasks are numbered 0 through n−1. Edges (a,b) mean a precedes b. Return whether every task can finish.",
    "setup": "def possible(n, edges):\n    return ...",
    "solution": "def possible(n, edges):\n    nexts = [[] for _ in range(n)]\n    degree = [0]*n\n    for a,b in edges:\n        nexts[a].append(b)\n        degree[b] += 1\n    ready = [i for i,d in enumerate(degree) if d == 0]\n    done = 0\n    while ready:\n        done += 1\n        for b in nexts[ready.pop()]:\n            degree[b] -= 1\n            if degree[b] == 0:\n                ready.append(b)\n    return done == n",
    "question": "Are all blocked vertices on a cycle?",
    "explanation": "No. In the second example task 2 depends on the cycle but does not belong to it.",
    "example": "possible(4, [(0, 1), (0, 2), (1, 3), (2, 3)])  →  True",
    "predict": "possible(3, [(0, 1), (1, 0), (1, 2)])",
    "expected": "False",
    "formula": "T=O(|V|+|E|)"
  },
  "dsa-17": {
    "title": "Choose nonadjacent rewards",
    "theory": "An optimal prefix either skips the final reward or takes it and skips its neighbor. The two alternatives depend only on the previous two prefix scores. Store both before advancing.",
    "trace": "Best scores for prefixes of [2, 7, 9] are 2, 7 and 11. Taking 9 allows adding the first 2.",
    "prompt": "Return the largest sum with no adjacent selections. Choosing nothing is allowed. Use constant extra memory.",
    "setup": "def rewards(values):\n    return ...",
    "solution": "def rewards(values):\n    older, best = 0, 0\n    for v in values:\n        older,best = best,max(best,older+v)\n    return best",
    "question": "Why can choosing the largest individual reward fail?",
    "explanation": "In [5, 6, 5], taking 6 blocks both neighbors, which together pay 10.",
    "example": "rewards([2, 7, 9])  →  11",
    "predict": "rewards([-2, -1])",
    "expected": "0",
    "formula": "D_i=\\max(D_{i-1},D_{i-2}+v_i),\\quad D_{-1}=D_0=0"
  },
  "dsa-18": {
    "title": "Use an item once",
    "theory": "Let a table entry hold the best value fitting within its capacity. Descending updates read smaller entries before this item has changed them. Ascending updates can reuse a newly updated entry and count the same item again.",
    "trace": "At capacity 6 the one weight-3 item reads the old entry for capacity 3, still zero. Later capacity 3 becomes 5. The final score stays 5.",
    "prompt": "Return the best total value under an integer capacity limit. Each (positive integer weight, value) pair can be used once.",
    "setup": "def pack(items, limit):\n    return ...",
    "solution": "def pack(items, limit):\n    dp = [0]*(limit+1)\n    for w,v in items:\n        for c in range(limit,w-1,-1):\n            dp[c] = max(dp[c],dp[c-w]+v)\n    return dp[limit]",
    "question": "What does ascending iteration model?",
    "explanation": "Unlimited copies of the current item. The first case would return 10, exposing the error.",
    "example": "pack([(3, 5)], 6)  →  5",
    "predict": "pack([(3, 5), (2, 4), (5, 8)], 5)",
    "expected": "9",
    "formula": "D_i(c)=\\max\\{D_{i-1}(c),\\,v_i+D_{i-1}(c-w_i)\\}\\quad(c\\ge w_i)"
  },
  "dsa-19": {
    "title": "Expand both palindrome centers",
    "theory": "Every nonempty palindrome has a central character or a central gap. Expand symmetrically while the two ends match. After the first failed comparison, the last valid interval lies just inside the two pointers.",
    "trace": "The gap between the b characters matches bb first and abba next. The pointers then cross the string boundaries.",
    "prompt": "Return the length of the longest contiguous palindrome. Check odd and even centers using constant extra space.",
    "setup": "def palindrome(s):\n    return ...",
    "solution": "def palindrome(s):\n    best = 0\n    for i in range(len(s)):\n        for l,r in [(i,i),(i,i+1)]:\n            while l >= 0 and r < len(s) and s[l] == s[r]:\n                l -= 1\n                r += 1\n            best = max(best,r-l-1)\n    return best",
    "question": "Which input triggers quadratic time?",
    "explanation": "A string of identical characters lets most centers expand many times. There are linearly many centers and up to linear work per center.",
    "example": "palindrome('abba')  →  4",
    "predict": "palindrome('bananas')",
    "expected": "5",
    "formula": "\\ell=r-l-1\\quad\\text{after expansion stops}"
  },
  "dsa-20": {
    "title": "Track the smallest possible tails",
    "theory": "For each attainable length keep the smallest ending value of a strictly increasing subsequence. A smaller tail leaves more choices for future extensions. Replace the first tail at least as large as the new value.",
    "trace": "3 is replaced by 1. The first 2 extends the list, the second 2 replaces its equal, and 4 extends it to length three.",
    "prompt": "Return the length of a longest strictly increasing subsequence using binary search.",
    "setup": "def lis(values):\n    return ...",
    "solution": "def lis(values):\n    from bisect import bisect_left\n    tails = []\n    for x in values:\n        i = bisect_left(tails,x)\n        if i == len(tails):\n            tails.append(x)\n        else:\n            tails[i] = x\n    return len(tails)",
    "question": "Is the final tails array always a subsequence?",
    "explanation": "No. For [2, 3, 1] it becomes [1, 3], which never appears in that order. Recovering a path requires predecessor information.",
    "example": "lis([3, 1, 2, 2, 4])  →  3",
    "predict": "lis([5, 5, 5])",
    "expected": "1",
    "formula": "T=O(n\\log(n+1)),\\qquad S=O(n)"
  },
  "lab-linear-algebra": {
    "title": "Project onto a direction",
    "theory": "The dot product measures alignment but also grows with vector length. Divide by the squared length of the direction to recover the coefficient of the nearest point on its line. The leftover vector is perpendicular to that line.",
    "trace": "For x = (3, 5) and u = (2, 0), the coefficient is 6/4. Multiplying u by 1.5 gives (3, 0), leaving (0, 5).",
    "prompt": "Return the projection of x onto u as a list, or None for a zero direction. Assume vectors of equal length.",
    "setup": "def project(x, u):\n    return ...",
    "solution": "def project(x, u):\n    norm2 = sum(v*v for v in u)\n    if not norm2:\n        return None\n    a = sum(p*q for p,q in zip(x,u))/norm2\n    return [a*v for v in u]",
    "question": "Does doubling the direction change the projected point?",
    "explanation": "The numerator doubles and denominator quadruples. The coefficient halves, cancelling the doubled direction.",
    "example": "project([3, 5], [2, 0])  →  [3, 0]",
    "predict": "project([2, 4], [1, 1])",
    "expected": "[3, 3]",
    "formula": "\\operatorname{proj}_u(x)=\\frac{x^\\top u}{u^\\top u}\\,u"
  },
  "lab-calculus": {
    "title": "Check a chain rule numerically",
    "theory": "A centered difference compares nearby function values on both sides. Symmetry cancels the leading one-sided error. A very small step can still amplify rounding when subtracting nearly equal numbers.",
    "trace": "At x = 1 the inner value is 3 and its slope is 2. The square contributes slope 6. Multiplication gives 12.",
    "prompt": "For the square of 2x + 1, return the analytic slope and centered estimate rounded to five decimals. Assume positive h.",
    "setup": "def slopes(x, h):\n    return ...",
    "solution": "def slopes(x, h):\n    def f(t):\n        return (2*t+1)**2\n    return 4*(2*x+1), round((f(x+h)-f(x-h))/(2*h),5)",
    "question": "Why does this quadratic look exact even for a large step?",
    "explanation": "Third and higher derivatives vanish. Try a cubic and the centered difference acquires an error proportional to the squared step.",
    "example": "slopes(1, 0.001)  →  (12, 12)",
    "predict": "slopes(-0.5, 0.01)",
    "expected": "(0, 0)",
    "formula": "f(x)=(2x+1)^2,\\quad f'(x)=4(2x+1)\\approx\\frac{f(x+h)-f(x-h)}{2h}"
  },
  "lab-probability-statistics": {
    "title": "Estimate sampling error",
    "theory": "An independent Bernoulli trial has variance p times its failure probability. Variances add for independent trials. Dividing the count by n divides its variance by n squared. The standard error is the square root of that variance.",
    "trace": "At p = 0.5 the trial variance is 0.25. For 100 draws the mean has variance 0.0025 and standard error 0.05.",
    "prompt": "Return the theoretical standard error of an independent sample proportion for n > 0 rounded to six decimals.",
    "setup": "def se(p, n):\n    return ...",
    "solution": "def se(p, n):\n    from math import sqrt\n    return round(sqrt(p*(1-p)/n),6)",
    "question": "What if each person contributes ten identical observations?",
    "explanation": "The observations within a person are perfectly correlated. Treat independent people as sampling units or the uncertainty estimate will be too small.",
    "example": "se(0.5, 100)  →  0.05",
    "predict": "se(0.5, 400)",
    "expected": "0.025",
    "formula": "\\mathrm{SE}(\\hat p)=\\sqrt{\\frac{p(1-p)}{n}}"
  },
  "lab-dev-setup-tooling": {
    "title": "Audit a kernel snapshot",
    "theory": "A version pin describes the environment you want. The active notebook kernel reports the environment you have. Comparing snapshots makes drift visible without installing anything or changing a running kernel.",
    "trace": "Package a matches its pin. Package b exists at version 1 instead of 2, and c is missing. Extra packages have no required pin in this exercise.",
    "prompt": "Given exact version strings, return sorted (name, required, installed) tuples only for mismatches. Use None for missing packages.",
    "setup": "def drift(required, installed):\n    return ...",
    "solution": "def drift(required, installed):\n    return sorted((k,v,installed.get(k)) for k,v in required.items()\n                  if installed.get(k) != v)",
    "question": "Why avoid converting version strings to floats?",
    "explanation": "1.10 and 1.1 collapse to the same float. Real version ordering needs a version parser, whereas exact snapshot comparison can compare strings.",
    "example": "drift({'a': '1', 'b': '2', 'c': '3'}, {'a': '1', 'b': '1'})  →  [('b', '2', '1'), ('c', '3', None)]",
    "predict": "drift({'x': '1.10'}, {'x': '1.1'})",
    "expected": "[('x', '1.10', '1.1')]",
    "formula": null
  },
  "lab-git": {
    "title": "Explain a partially staged file",
    "theory": "The staging area is a snapshot of file contents. Editing a file after staging creates a second difference. Compare the last commit with the index for staged changes, then the index with the working tree for unstaged changes.",
    "trace": "File a changes from A to B in the index, then from B to C in the working tree. It belongs in both lists.",
    "prompt": "Represent snapshots as path-to-text dictionaries. Return sorted lists of staged and unstaged changed paths. Include additions and deletions.",
    "setup": "def status(head, index, work):\n    return ...",
    "solution": "def status(head, index, work):\n    def diff(a,b):\n        return sorted(k for k in a.keys() | b.keys() if a.get(k) != b.get(k))\n    return diff(head,index), diff(index,work)",
    "question": "How does this simplified model differ from Git?",
    "explanation": "It groups untracked files with unstaged changes. Git normally reports those separately and also considers ignored paths and file modes.",
    "example": "status({'a': 'A'}, {'a': 'B'}, {'a': 'C'})  →  (['a'], ['a'])",
    "predict": "status({'x': '1'}, {}, {'y': '2'})",
    "expected": "(['x'], ['y'])",
    "formula": null
  },
  "lab-from-scratch": {
    "title": "Recover slope and intercept",
    "theory": "With an intercept, the fitted line passes through the sample means. Centering both coordinates removes the intercept from the slope calculation. Divide centered cross-products by centered input squares, then recover the intercept.",
    "trace": "The line through (1, 3) and (3, 7) rises four units over two. Its slope is 2 and its value at zero is 1.",
    "prompt": "Return (slope, intercept) for nonempty rows of (x,y). If all x values are equal, choose zero slope and the mean y.",
    "setup": "def fit(rows):\n    return ...",
    "solution": "def fit(rows):\n    from statistics import mean\n    mx,my = map(mean,zip(*rows))\n    den = sum((x-mx)**2 for x,y in rows)\n    w = sum((x-mx)*(y-my) for x,y in rows)/den if den else 0\n    return w,my-w*mx",
    "question": "Is the constant-input solution unique?",
    "explanation": "Only the prediction at the observed input is determined. Many slope and intercept pairs give that same prediction.",
    "example": "fit([(1, 3), (3, 7)])  →  (2, 1)",
    "predict": "fit([(2, 3), (2, 7)])",
    "expected": "(0, 5)",
    "formula": "w=\\frac{\\sum_i(x_i-\\bar x)(y_i-\\bar y)}{\\sum_i(x_i-\\bar x)^2},\\qquad b=\\bar y-w\\bar x"
  },
  "lab-theory-metrics": {
    "title": "Compute F1 from counts",
    "theory": "The harmonic mean rewards a balance between precision and recall. Rewriting it in terms of counts avoids dividing by an undefined intermediate rate. True negatives play no part in the score.",
    "trace": "Two hits, one false alarm and three misses give numerator 4 and denominator 8. The score is 0.5.",
    "prompt": "Return F1 rounded to four decimals given true positives, false positives and false negatives. Use zero for an undefined score.",
    "setup": "def f1(tp, fp, fn):\n    return ...",
    "solution": "def f1(tp, fp, fn):\n    den = 2*tp+fp+fn\n    return round(2*tp/den,4) if den else 0",
    "question": "Would doubling true negatives change F1?",
    "explanation": "No. If correct rejections matter to the decision, also report specificity or an explicit cost measure.",
    "example": "f1(2, 1, 3)  →  0.5",
    "predict": "f1(1, 0, 1)",
    "expected": "0.6667",
    "formula": "F_1=\\frac{2\\,\\mathrm{TP}}{2\\,\\mathrm{TP}+\\mathrm{FP}+\\mathrm{FN}}"
  },
  "lab-pipeline-mastery": {
    "title": "Fit imputation inside a fold",
    "theory": "Imputation learns a parameter even though it never sees the label. Fit it from observed training entries only. Retain the fitted statistic for every later transformation so a new validation row cannot change another row.",
    "trace": "The observed training values 2 and 6 give mean 4. The validation value 100 never participates in that estimate.",
    "prompt": "Replace missing validation values with the mean of nonmissing training values. Use 0 if all training entries are missing. Preserve observed zeros.",
    "setup": "def fill(train, valid):\n    return ...",
    "solution": "def fill(train, valid):\n    from statistics import mean\n    known = [v for v in train if v is not None]\n    default = mean(known) if known else 0\n    return [default if v is None else v for v in valid]",
    "question": "Why is v or default a poor substitute?",
    "explanation": "Zero is false in a Boolean context. It would be overwritten even when it represents a genuine measurement.",
    "example": "fill([2, None, 6], [None, 100])  →  [4, 100]",
    "predict": "fill([3, 5], [0, None])",
    "expected": "[0, 4]",
    "formula": "\\mu_{\\text{train}}=\\frac{1}{|I|}\\sum_{i\\in I}x_i,\\quad I=\\{i\\in\\text{train}:x_i\\text{ observed}\\}"
  },
  "lab-week-4-5-fundamentals": {
    "title": "Differentiate a ReLU neuron",
    "theory": "The incoming loss gradient travels through the activation before it reaches the weight. A negative preactivation blocks that path. At the kink we choose the common convention of zero derivative.",
    "trace": "With x = 3 and w = 2 the neuron outputs 6. The target is 4, so half squared error has output gradient 2. Multiplying by x gives 6.",
    "prompt": "Return (ReLU output, weight gradient) for half squared error and no bias. Use derivative zero at the origin.",
    "setup": "def neuron(x, w, y):\n    return ...",
    "solution": "def neuron(x, w, y):\n    z = x*w\n    out = max(0,z)\n    return out, (out-y)*x if z > 0 else 0",
    "question": "Can a neuron have positive loss and zero weight gradient?",
    "explanation": "Yes. A negative preactivation blocks the derivative even when the target is positive. Other inputs may still activate the neuron.",
    "example": "neuron(3, 2, 4)  →  (6, 6)",
    "predict": "neuron(2, -1, 3)",
    "expected": "(0, 0)",
    "formula": "L=\\tfrac12(\\max(0,wx)-y)^2,\\qquad \\frac{\\partial L}{\\partial w}=(wx-y)x\\,\\mathbf{1}\\{wx>0\\}"
  },
  "lab-week-6-7-pytorch-cnns": {
    "title": "Slide a filter with stride",
    "theory": "A convolutional layer shares weights across positions. In the cross-correlation convention, multiply the kernel in its given order by each window. A stride larger than one skips possible starts. Drop any incomplete final window.",
    "trace": "With stride 2 the windows are [1, 3] and [2, 8]. Applying [−1, 1] returns the adjacent differences 2 and 6. The final 4 is unused.",
    "prompt": "Implement valid one-dimensional cross-correlation for a nonempty kernel and positive stride. Use no padding.",
    "setup": "def slide(xs, kernel, stride):\n    return ...",
    "solution": "def slide(xs, kernel, stride):\n    k = len(kernel)\n    return [sum(a*b for a,b in zip(xs[i:i+k],kernel))\n            for i in range(0,len(xs)-k+1,stride)]",
    "question": "What changes if you reverse the first kernel?",
    "explanation": "The sign of every difference flips. Check orientation when comparing a mathematical convolution with a neural network layer.",
    "example": "slide([1, 3, 2, 8, 4], [-1, 1], 2)  →  [2, 6]",
    "predict": "slide([1, 2, 4], [2, 1], 1)",
    "expected": "[4, 8]",
    "formula": "y_i=\\sum_{j=0}^{k-1}x_{is+j}w_j"
  },
  "lab-week-9-11-sequences-transformers": {
    "title": "Stabilize masked attention",
    "theory": "Softmax is unchanged when you subtract the same constant from every visible score. Subtract the largest visible logit so exponentials cannot overflow. Mask first to prevent an enormous hidden logit from suppressing every visible weight numerically.",
    "trace": "The visible logits are equal, so each value receives half the mass. The huge hidden score has no influence and the answer is 6.",
    "prompt": "Return the softmax-weighted average of the first n values rounded to four decimals. Inputs have equal length and n is positive and within bounds.",
    "setup": "def attend(scores, values, n):\n    return ...",
    "solution": "def attend(scores, values, n):\n    from math import exp\n    s = scores[:n]\n    m = max(s)\n    w = [exp(x-m) for x in s]\n    return round(sum(a*v for a,v in zip(w,values))/sum(w),4)",
    "question": "What if every position is masked?",
    "explanation": "There is no distribution to normalize. Define a separate behavior such as skipping that query instead of silently dividing by zero.",
    "example": "attend([0, 0, 10000], [4, 8, 99], 2)  →  6",
    "predict": "attend([1000, 1001], [0, 1], 2)",
    "expected": "0.7311",
    "formula": "h=\\frac{\\sum_{i=1}^n v_i e^{s_i-m}}{\\sum_{i=1}^n e^{s_i-m}},\\quad m=\\max_{i\\le n}s_i"
  },
  "lab-week-8-13-modern-dl": {
    "title": "Compare embedding directions",
    "theory": "Cosine similarity removes vector length by dividing the dot product by both norms. This makes positive rescaling invisible. A zero embedding has no direction, so a separate policy is needed.",
    "trace": "The first candidate points opposite to the query. The second is aligned. The third is perpendicular. The aligned candidate wins despite its smaller magnitude than the first.",
    "prompt": "Return the index of the highest cosine similarity. Skip zero candidates, prefer earlier ties and return None if the query or all candidates have zero norm.",
    "setup": "def nearest(q, candidates):\n    return ...",
    "solution": "def nearest(q, candidates):\n    from math import hypot\n    norm = hypot(*q)\n    if not norm:\n        return None\n    best, idx = -2, None\n    for i,c in enumerate(candidates):\n        size = hypot(*c)\n        if size:\n            score = sum(x*y for x,y in zip(q,c))/(norm*size)\n            if score > best:\n                best, idx = score, i\n    return idx",
    "question": "Why initialize the score below −1?",
    "explanation": "A valid best candidate can have negative similarity. Starting at zero would reject all candidates pointing partly away from the query.",
    "example": "nearest([1, 0], [[-5, 0], [1, 0], [0, 1]])  →  1",
    "predict": "nearest([1, 0], [[0, 0], [-1, 0]])",
    "expected": "1",
    "formula": "\\cos\\theta=\\frac{q^\\top c}{\\lVert q\\rVert_2\\lVert c\\rVert_2}"
  },
  "lab-week-6-8-regularization": {
    "title": "Stop after a validation plateau",
    "theory": "Patience counts consecutive evaluations without strict improvement. Reset it on a new best and retain the best checkpoint separately from the point at which training stops. Equal losses count as stale here.",
    "trace": "Loss reaches 2 in epoch 2. Two stale epochs then trigger a stop at epoch 4, before a hypothetical later improvement.",
    "prompt": "Return (best epoch, final epoch visited), counting from 1. Losses are nonempty and patience is positive.",
    "setup": "def stop(losses, patience):\n    return ...",
    "solution": "def stop(losses, patience):\n    best, stale = 1, 0\n    for i,v in enumerate(losses,1):\n        if i == 1 or v < losses[best-1]:\n            best, stale = i, 0\n        else:\n            stale += 1\n            if stale >= patience:\n                break\n    return best,i",
    "question": "Why avoid choosing patience using the test set?",
    "explanation": "Every such choice adapts the training procedure to test noise. Reserve a final untouched evaluation.",
    "example": "stop([3, 2, 2, 4, 1], 2)  →  (2, 4)",
    "predict": "stop([3, 4, 2, 3], 2)",
    "expected": "(3, 4)",
    "formula": "t^*=\\arg\\min_{1\\le t\\le t_{\\text{stop}}} L_{\\text{valid}}(t)"
  },
  "lab-sql": {
    "title": "Build a running balance in SQLite",
    "theory": "A window aggregate keeps each transaction visible. Partition by account, order by a unique sequence within each account and use a row frame from the first record through the current one. The final output order is a separate choice.",
    "trace": "Account A starts with 5 and then spends 2, reaching 3. Account B starts its own balance at 8 even though its input row appeared between the A rows.",
    "prompt": "Load (account, sequence, amount) rows into an in-memory SQLite table. Use SUM OVER to return (account, sequence, balance) tuples sorted by account and sequence.",
    "setup": "def balances(rows):\n    return ...",
    "solution": "def balances(rows):\n    import sqlite3\n    db = sqlite3.connect(':memory:')\n    try:\n        db.execute('CREATE TABLE tx(acct TEXT, seq INT, amt INT)')\n        db.executemany('INSERT INTO tx VALUES (?,?,?)',rows)\n        return db.execute('''\n            SELECT acct, seq, SUM(amt) OVER (\n              PARTITION BY acct ORDER BY seq\n              ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)\n            FROM tx ORDER BY acct, seq\n        ''').fetchall()\n    finally:\n        db.close()",
    "question": "What if two rows share a sequence number?",
    "explanation": "Add a stable transaction ID to both orderings. A row frame alone cannot choose the order of tied rows.",
    "example": "balances([('A', 1, 5), ('B', 1, 8), ('A', 2, -2)])  →  [('A', 1, 5), ('A', 2, 3), ('B', 1, 8)]",
    "predict": "balances([('X', 2, 2), ('X', 1, -1)])",
    "expected": "[('X', 1, -1), ('X', 2, 1)]",
    "formula": "B_{a,t}=\\sum_{i\\le t}\\mathrm{amount}_{a,i}"
  },
  "lab-pipelines-orchestration": {
    "title": "Rebuild a partition safely",
    "theory": "A complete partition snapshot can replace its predecessor. Appending it would duplicate rows on retry and retain records deleted at the source. Scope the replacement narrowly so adjacent days survive.",
    "trace": "Keep day 1 untouched and replace both old day 2 records with the single new value 9. Repeating the operation produces the same result.",
    "prompt": "Given (day, value) rows and replacement values for one day, return sorted updated rows without mutating the input. An empty replacement clears the day.",
    "setup": "def replace_day(rows, day, values):\n    return ...",
    "solution": "def replace_day(rows, day, values):\n    keep = [(d,v) for d,v in rows if d != day]\n    return sorted(keep+[(day,v) for v in values])",
    "question": "When is replacement dangerous?",
    "explanation": "A partial extract can remove valid rows. Verify completeness and commit the replacement atomically before declaring the run successful.",
    "example": "replace_day([(1, 3), (2, 5), (2, 8)], 2, [9])  →  [(1, 3), (2, 9)]",
    "predict": "replace_day([(1, 3), (2, 9)], 2, [9])",
    "expected": "[(1, 3), (2, 9)]",
    "formula": "F_d(F_d(S))=F_d(S)"
  },
  "lab-spark": {
    "title": "Measure a skewed shuffle",
    "theory": "With one worker per partition and equal per-row costs, the largest partition controls completion time. Compare its size to the mean over every partition, including empty ones. This toy partitioner uses integer remainder.",
    "trace": "Keys 0, 4 and 8 all reach bucket 0. Key 1 goes to bucket 1. Four buckets average one row each, so the busiest has three times the average.",
    "prompt": "Assign keys by remainder modulo p for positive p. Return peak load divided by mean load rounded to two decimals, or zero for no keys.",
    "setup": "def skew(keys, p):\n    return ...",
    "solution": "def skew(keys, p):\n    counts = [0]*p\n    for k in keys:\n        counts[k % p] += 1\n    return round(max(counts)*p/len(keys),2) if keys else 0",
    "question": "Can adding partitions split one repeated key?",
    "explanation": "A deterministic key partitioner keeps equal keys together. Partial aggregation or salting followed by a second merge can spread the work.",
    "example": "skew([0, 4, 8, 1], 4)  →  3",
    "predict": "skew([1, 1, 1, 1], 8)",
    "expected": "8",
    "formula": "\\text{skew}=\\frac{\\max_i n_i}{\\left(\\sum_i n_i\\right)/p}"
  },
  "lab-docker-serving": {
    "title": "Verify preprocessing parity",
    "theory": "A packaged model inherits the preprocessing used at training. A successful response can still be wrong if the serving layer changes feature order or units. A fixed fixture makes those differences observable.",
    "trace": "The model expects dollars before quantity. Convert 250 cents to 2.5 and read quantity 3 by name even though quantity appears first.",
    "prompt": "Return features in order (dollars, quantity). Use None for missing keys, negative values or fields that are not plain integers.",
    "setup": "def features(row):\n    return ...",
    "solution": "def features(row):\n    c,q = row.get('cents'),row.get('qty')\n    if type(c) is int and type(q) is int and min(c,q) >= 0:\n        return c/100,q\n    return None",
    "question": "Which fixture exposes swapped features?",
    "explanation": "Use unequal expected values like 2.5 and 3. Equal values would conceal an ordering error.",
    "example": "features({'qty': 3, 'cents': 250})  →  (2.5, 3)",
    "predict": "features({'qty': 0, 'cents': 0})",
    "expected": "(0, 0)",
    "formula": null
  },
  "lab-mlops-cloud": {
    "title": "Compare release manifests",
    "theory": "A model name can point to several artifacts over time. Compare immutable identifiers for code, data, environment and weights. Missing evidence should trigger review even when both manifests omit the same field.",
    "trace": "Code and environment match. Data advances from d1 to d2 and the new weights ID is absent, so both fields need investigation.",
    "prompt": "Return a sorted list of fields among code, data, env and weights that differ or lack a nonempty ID on either side.",
    "setup": "def review(old, new):\n    return ...",
    "solution": "def review(old, new):\n    return sorted(k for k in ('code','data','env','weights')\n                  if not old.get(k) or old[k] != new.get(k))",
    "question": "Do identical manifests prove identical predictions?",
    "explanation": "They narrow the search. Runtime configuration, numerical nondeterminism and live feature sources can still differ.",
    "example": "review({'code': 'c', 'data': 'd1', 'env': 'e', 'weights': 'w'}, {'code': 'c', 'data': 'd2', 'env': 'e'})  →  ['data', 'weights']",
    "predict": "review({}, {})",
    "expected": "['code', 'data', 'env', 'weights']",
    "formula": null
  },
  "lab-power-design": {
    "title": "Budget for a smaller effect",
    "theory": "Under a fixed-variance normal approximation, the standard error falls with the inverse square root of the group size. Keeping significance and power targets fixed makes required size proportional to the inverse squared absolute effect.",
    "trace": "Halving the target from 4 to 2 percentage points multiplies the required group size by four. A 500-person arm becomes 2,000.",
    "prompt": "Scale a previous per-arm size for a new positive effect with the same variance assumptions. Round upward to whole people.",
    "setup": "def resize(n, old, new):\n    return ...",
    "solution": "def resize(n, old, new):\n    from math import ceil\n    return ceil(n*(old/new)**2)",
    "question": "Why is this only a planning approximation?",
    "explanation": "Binary outcome variance may change with the baseline rate. Clustering, attrition and multiple comparisons can also change the required budget.",
    "example": "resize(500, 4, 2)  →  2000",
    "predict": "resize(101, 1, 2)",
    "expected": "26",
    "formula": "n_{\\text{new}}=\\left\\lceil n_{\\text{old}}\\left(\\frac{\\delta_{\\text{old}}}{\\delta_{\\text{new}}}\\right)^2\\right\\rceil"
  },
  "lab-analysis-traps": {
    "title": "Standardize the traffic mix",
    "theory": "An overall conversion rate mixes performance with traffic composition. Apply the same target shares to both groups to compare like with like when the strata are measured before treatment. Inspect support in every stratum first.",
    "trace": "Rates of 0.8 and 0.2 with equal target shares contribute 0.4 and 0.1. The standardized rate is 0.5 even though most observations came from the first stratum.",
    "prompt": "Combine (successes, trials) rows with nonnegative target shares summing to one. Return None if a positive-share group has zero trials. Round to four decimals.",
    "setup": "def standardize(rows, shares):\n    return ...",
    "solution": "def standardize(rows, shares):\n    total = 0\n    for (s,n),w in zip(rows,shares):\n        if w and not n:\n            return None\n        if w:\n            total += w*s/n\n    return round(total,4)",
    "question": "Why avoid stratifying on clicks caused by treatment?",
    "explanation": "It can select different kinds of people in each arm. Standardizing those groups does not recover the effect on everyone assigned.",
    "example": "standardize([(80, 100), (2, 10)], [0.5, 0.5])  →  0.5",
    "predict": "standardize([(1, 2), (0, 0)], [0.8, 0.2])",
    "expected": "None",
    "formula": "\\hat p=\\sum_{i:w_i>0} w_i\\frac{s_i}{n_i}"
  },
  "lab-causal": {
    "title": "Separate the population and treated effects",
    "theory": "In a simulation both potential outcomes can be known. Average each individual difference across everyone for the population effect, or only across treated people for the treated effect. They differ when benefit varies with assignment.",
    "trace": "The treated person gains 4. The untreated person would gain 0. The population average is 2 while the treated average is 4.",
    "prompt": "Rows contain (outcome without treatment, outcome with treatment, treated flag). Return (population effect, treated effect), using None for empty groups.",
    "setup": "def effects(rows):\n    return ...",
    "solution": "def effects(rows):\n    from statistics import mean\n    all_d = [b-a for a,b,t in rows]\n    treated = [b-a for a,b,t in rows if t]\n    return mean(all_d) if all_d else None, mean(treated) if treated else None",
    "question": "Why can’t we usually calculate these differences directly?",
    "explanation": "Only one potential outcome is observed for a person under a given assignment. Randomization can identify an average effect without observing every individual difference.",
    "example": "effects([(1, 5, True), (2, 2, False)])  →  (2, 4)",
    "predict": "effects([(3, 1, False)])",
    "expected": "(-2, None)",
    "formula": "\\mathrm{ATE}=\\mathbb E[Y(1)-Y(0)],\\qquad \\mathrm{ATT}=\\mathbb E[Y(1)-Y(0)\\mid T=1]"
  },
  "lab-forecasting": {
    "title": "Backtest a seasonal baseline",
    "theory": "A seasonal naive forecast repeats the value one full period ago. Start evaluation only after a complete period is available. Score the same target timestamps for every competing model.",
    "trace": "For period 2 the forecasts are 2, 8 and 3. Against 3, 6 and 3, the absolute errors are 1, 2 and 0, averaging 1.",
    "prompt": "Return the mean absolute error of the seasonal baseline for positive period, rounded to four decimals. Return None without evaluable targets.",
    "setup": "def seasonal(xs, period):\n    return ...",
    "solution": "def seasonal(xs, period):\n    errors = [abs(xs[i]-xs[i-period]) for i in range(period,len(xs))]\n    return round(sum(errors)/len(errors),4) if errors else None",
    "question": "What mistake can Python negative indexing hide?",
    "explanation": "Starting at index zero reads values from the end of the series. That silently allows the future to influence early forecasts.",
    "example": "seasonal([2, 8, 3, 6, 3], 2)  →  1",
    "predict": "seasonal([1, 4, 2], 1)",
    "expected": "2.5",
    "formula": "\\mathrm{MAE}=\\frac{1}{n-s}\\sum_{t=s+1}^n |x_t-x_{t-s}|"
  },
  "lab-recommender-systems": {
    "title": "Score the first useful result",
    "theory": "Reciprocal rank rewards a useful result near the top. Score each query separately before averaging so queries with no hits still contribute zero. Only the earliest relevant item matters.",
    "trace": "The first list has a hit at rank 2 for half a point. The second list misses for zero. Their mean is 0.25.",
    "prompt": "Each query is a pair of ranked IDs and relevant IDs. Return mean reciprocal rank rounded to four decimals, or None for no queries.",
    "setup": "def mrr(queries):\n    return ...",
    "solution": "def mrr(queries):\n    scores = []\n    for ranked, relevant in queries:\n        wanted = set(relevant)\n        scores.append(next((1/i for i,x in enumerate(ranked,1) if x in wanted),0))\n    return round(sum(scores)/len(scores),4) if scores else None",
    "question": "Can this score distinguish one hit from ten if both start at rank one?",
    "explanation": "No. Add recall at a cutoff when the goal includes finding many relevant items.",
    "example": "mrr([([1, 2], [2]), ([3], [4])])  →  0.25",
    "predict": "mrr([([2, 3], [2, 3]), ([], [1])])",
    "expected": "0.5",
    "formula": "\\mathrm{MRR}=\\frac1N\\sum_{i=1}^N\\frac{1}{r_i},\\quad r_i=\\infty\\text{ for a miss}"
  },
  "lab-ml-system-design": {
    "title": "Size a service for one failure",
    "theory": "Estimate usable throughput per replica by multiplying measured capacity by a utilization target. Round the number needed for peak load upward and add one spare if the system must tolerate losing one replica.",
    "trace": "Each replica handles 100 requests per second at saturation and 75 at target. A peak of 160 needs three active replicas and one spare.",
    "prompt": "Return total replicas for nonnegative peak, positive capacity and a utilization fraction above zero and at most one. Keep one spare even when idle.",
    "setup": "def replicas(peak, capacity, target):\n    return ...",
    "solution": "def replicas(peak, capacity, target):\n    from math import ceil\n    return ceil(peak/(capacity*target))+1",
    "question": "Does this guarantee acceptable tail latency?",
    "explanation": "No. Bursts, queueing and shared bottlenecks can dominate. Measure high-percentile latency under peak traffic and during a failure.",
    "example": "replicas(160, 100, 0.75)  →  4",
    "predict": "replicas(150, 100, 0.75)",
    "expected": "3",
    "formula": "N=\\left\\lceil\\frac{\\text{peak}}{\\text{capacity}\\cdot\\text{target}}\\right\\rceil+1"
  },
  "lab-whiteboard-derivations": {
    "title": "Accumulate a vector gradient",
    "theory": "For half squared error each example contributes its residual times its feature vector. Summing these vectors gives the gradient of total loss. Divide by the number of examples for mean loss. Each coordinate has the same interpretation as a scalar slope.",
    "trace": "At zero weights the two residuals are −2 and −4. Multiplying by the two coordinate vectors and averaging gives [−1, −2].",
    "prompt": "Return the gradient of mean half squared error for rows of (features, target) and weights w. Assume a nonempty dataset with matching dimensions.",
    "setup": "def gradient(rows, w):\n    return ...",
    "solution": "def gradient(rows, w):\n    g = [0]*len(w)\n    for x,y in rows:\n        error = sum(a*b for a,b in zip(x,w))-y\n        for j,v in enumerate(x):\n            g[j] += error*v\n    return [v/len(rows) for v in g]",
    "question": "Why is there no factor of two?",
    "explanation": "The half in the objective cancels the 2 from differentiating the square. For plain mean squared error double every coordinate.",
    "example": "gradient([([1, 0], 2), ([0, 1], 4)], [0, 0])  →  [-1, -2]",
    "predict": "gradient([([2, 1], 3)], [1, 1])",
    "expected": "[0, 0]",
    "formula": "\\nabla_w L=\\frac{1}{n}X^\\top(Xw-y)"
  },
  "lab-behavioral-process": {
    "title": "Defend a performance claim",
    "theory": "State the original measurement and the new one before computing improvement. Absolute reduction keeps the units. Relative reduction divides by the baseline. A negative reduction means the measured latency grew.",
    "trace": "Latency falls from 200 ms to 150 ms. The saving is 50 ms, or one quarter of the baseline. A defensible claim also names the traffic and percentile measured.",
    "prompt": "Return (milliseconds saved, percent reduction rounded to one decimal). Use None for the percentage when baseline is zero.",
    "setup": "def improvement(before, after):\n    return ...",
    "solution": "def improvement(before, after):\n    saved = before-after\n    return saved, round(100*saved/before,1) if before else None",
    "question": "How would you present the first result in an interview?",
    "explanation": "For example, if those were matched p95 measurements, say that p95 fell from 200 to 150 ms on the same replay. Describe your specific change and what the replay did not cover.",
    "example": "improvement(200, 150)  →  (50, 25)",
    "predict": "improvement(100, 120)",
    "expected": "(-20, -20)",
    "formula": "\\text{reduction}=\\frac{t_{\\text{before}}-t_{\\text{after}}}{t_{\\text{before}}}\\times100\\%"
  },
  "lab-broadcasting": {
    "title": "Broadcast a baseline",
    "theory": "Broadcasting lines up trailing axes. Two sizes are compatible if they match or one is 1. Subtracting a feature mean vector from a matrix repeats the same offsets across rows without creating an explicit repeated matrix.",
    "trace": "Subtract [1, 2] from both rows. The first becomes [2, 2] and the second becomes [4, 4].",
    "prompt": "Subtract a vector from each row. Reject mismatched widths with None instead of silently truncating.",
    "setup": "def center(rows, offsets):\n    return ...",
    "solution": "def center(rows, offsets):\n    if any(len(r) != len(offsets) for r in rows):\n        return None\n    return [[v-m for v,m in zip(r,offsets)] for r in rows]",
    "question": "How does a column of row means differ?",
    "explanation": "A column has a singleton feature axis. Each row receives its own offset across all features.",
    "example": "center([[3, 4], [5, 6]], [1, 2])  →  [[2, 2], [4, 4]]",
    "predict": "center([[1]], [1, 2])",
    "expected": "None",
    "formula": "Y_{ij}=X_{ij}-m_j"
  },
  "lab-trees": {
    "title": "Score a decision tree split",
    "theory": "Gini impurity is the chance that two independent labels sampled from one node disagree. A split helps when it makes its children more homogeneous. Weight the child impurities by how many examples reach them.",
    "trace": "The parent has equal class shares and impurity 0.5. Both children contain only one class. The reduction is 0.5.",
    "prompt": "Given two nonempty lists of binary labels, return parent impurity minus weighted child impurity, rounded to four decimals.",
    "setup": "def gain(left, right):\n    return ...",
    "solution": "def gain(left, right):\n    def impurity(labels):\n        p = sum(labels)/len(labels)\n        return 2*p*(1-p)\n    both = left+right\n    children = sum(len(a)*impurity(a) for a in (left,right))\n    return round(impurity(both)-children/len(both),4)",
    "question": "Why weight by size?",
    "explanation": "An isolated pure example can look impressive while leaving the majority almost unchanged. Weighting reflects the expected impurity of a random training row.",
    "example": "gain([1, 1], [0, 0])  →  0.5",
    "predict": "gain([1], [0, 1, 0])",
    "expected": "0.1667",
    "formula": "G=1-\\sum_c p_c^2,\\quad \\Delta G=G_P-\\sum_j\\frac{n_j}{n_P}G_j"
  },
  "lab-training-loop": {
    "title": "Trace optimizer steps",
    "theory": "Each backward pass adds to the gradient buffer. In a typical PyTorch loop, zero_grad clears previous gradients, backward computes new gradients and step updates the parameters. Intentional accumulation averages several small batches before stepping.",
    "trace": "Average the first two gradients to obtain 3. A step size of 0.5 reduces 10 to 8.5. The remaining gradient of 1 reduces it to 8.",
    "prompt": "Model a scalar optimizer. Update the weight once per group of k positive-size batches using their mean gradient. Include a short final group. Return the updated weights.",
    "setup": "def updates(w, grads, k, rate):\n    return ...",
    "solution": "def updates(w, grads, k, rate):\n    out = []\n    for i in range(0,len(grads),k):\n        group = grads[i:i+k]\n        w -= rate*sum(group)/len(group)\n        out.append(w)\n    return out",
    "question": "Why divide the last group by its actual size?",
    "explanation": "Using the full group size would shrink the last update. For unequal batch sizes, weight by the number of examples.",
    "example": "updates(10, [2, 4, 1], 2, 0.5)  →  [8.5, 8]",
    "predict": "updates(1, [-2, 2], 1, 0.5)",
    "expected": "[2, 1]",
    "formula": "w_{t+1}=w_t-\\eta\\frac{1}{k}\\sum_{i=1}^{k}g_i"
  },
  "lab-recurrence": {
    "title": "Trace a recurrent state",
    "theory": "A recurrent network passes a hidden state from one step to the next. The same weights operate at every position. In this scalar example, each step multiplies the old state by a decay factor before adding the current input.",
    "trace": "Start at zero. The first value gives 4. With zero input at the next step it decays to 2. Finally the last input adds 1 to the remaining 1.",
    "prompt": "Starting at zero, update the state as decay times the prior state plus the new input. Return every state.",
    "setup": "def states(xs, decay):\n    return ...",
    "solution": "def states(xs, decay):\n    out, h = [], 0\n    for x in xs:\n        h = decay*h+x\n        out.append(h)\n    return out",
    "question": "What changes at a decay of one?",
    "explanation": "This linear recurrence becomes a cumulative sum. Earlier inputs retain their full contribution.",
    "example": "states([4, 0, 1], 0.5)  →  [4, 2, 2]",
    "predict": "states([2, 1, 3], 0)",
    "expected": "[2, 1, 3]",
    "formula": "h_t=\\lambda h_{t-1}+x_t,\\quad h_0=0"
  },
  "lab-transformer": {
    "title": "Trace a residual connection",
    "theory": "A Transformer block uses a skip path around its attention and feed-forward sublayers. The sublayer must return a tensor with the same shape as its input to add the two directly. This small example isolates the residual addition.",
    "trace": "The first token adds [0, 1] to [2, 3]. The second adds [1, 0] to [1, 2]. The sequence length stays fixed.",
    "prompt": "Add each token vector to its corresponding update. Return None if either the token counts or matching widths differ.",
    "setup": "def residual(tokens, delta):\n    return ...",
    "solution": "def residual(tokens, delta):\n    if len(tokens) != len(delta):\n        return None\n    out = []\n    for x,d in zip(tokens,delta):\n        if len(x) != len(d):\n            return None\n        out.append([a+b for a,b in zip(x,d)])\n    return out",
    "question": "What if the sublayer returns only zeros?",
    "explanation": "This addition preserves the input exactly. Any separate normalization step still has its own effect.",
    "example": "residual([[2, 3], [1, 2]], [[0, 1], [1, 0]])  →  [[2, 4], [2, 2]]",
    "predict": "residual([[1, 2]], [[1]])",
    "expected": "None",
    "formula": "Y=X+F(X)"
  }
};
const chapterMath = [
  [
    "4\\text{ settled}-1\\text{ unknown}=3\\text{ identified rows}",
    "3\\text{ rows}-1\\text{ repeat}=2\\text{ known buyers}",
    "2\\le\\text{actual buyers}\\le3"
  ],
  [
    "\\text{Joined}=3\\times40+1\\times40=160",
    "\\text{Unique prices}=40",
    "\\text{Invoices}=40+40=80"
  ],
  [
    "R=V\\times\\frac BV\\times\\frac OB\\times\\frac RO",
    "\\frac{R_2}{R_1}=1.2\\times0.8\\times\\frac{2}{1.5}\\times1",
    "R_2=1.28\\times3{,}000=3{,}840"
  ],
  [
    "c(ax+b)+d=(ca)x+(cb+d)",
    "x\\le2\\Rightarrow y=1",
    "x>2\\Rightarrow y=3x-5"
  ],
  [
    "\\frac{dL}{dp}=-\\frac yp+\\frac{1-y}{1-p}",
    "\\frac{dL}{dz}=-y(1-p)+(1-y)p=p-y",
    "w'=0-0.1\\times(-1.5)=0.15"
  ],
  [
    "P(\\text{no sibling in train})=0.2^4=0.0016",
    "P(\\text{any sibling})=1-0.0016",
    "P(\\text{any sibling})=99.84\\%"
  ],
  [
    "L=\\frac{(y-f)^2}{2}\\Rightarrow-\\frac{dL}{df}=y-f",
    "\\text{Leaf}=\\frac{2+6}{2}=4",
    "\\eta=0.25\\Rightarrow(10,12)+(1,1)=(11,13)"
  ],
  [
    "(1-p)A<pM",
    "A<p(M+A)",
    "p>\\frac{A}{M+A}=\\frac{2}{10}=0.20"
  ],
  [
    "\\Delta=0.24-0.20=0.04",
    "\\mathrm{Var}\\approx\\frac{0.24\\times0.76+0.20\\times0.80}{100}",
    "\\mathrm{SE}\\approx0.059"
  ],
  [
    "\\text{After masking}\\to(0,\\ln3,-\\infty)",
    "\\text{Weights}=\\frac{(1,3,0)}{4}",
    "\\text{Output}=\\frac14\\times4+\\frac34\\times8=7"
  ],
  [
    "\\frac HR=\\frac CR\\times\\frac HC",
    "\\mathrm{recall}=0.8\\times0.5=0.4",
    "\\mathrm{precision}=\\frac{4\\text{ hits}}{5\\text{ slots}}=0.8"
  ],
  [
    "\\hat x_0=\\frac{x_t-b\\hat\\varepsilon}{a}",
    "\\hat x_0=\\frac{1+0.48}{0.8}=1.85",
    "\\text{Squared noise error}=(-0.8+1)^2=0.04"
  ],
  [
    "\\text{Full update}=512^2=262{,}144",
    "\\text{Adapter}=512\\times8+8\\times512=8{,}192",
    "\\text{Trainable share}=\\frac{1}{32}\\approx3.13\\%"
  ],
  [
    "\\text{Append twice}=20+13+13=46",
    "\\text{Merge twice}=12+8+5=25",
    "F(F(S,D),D)=F(S,D)"
  ],
  [
    "\\text{Established sum}=990\\times20=19{,}800",
    "\\text{New sum}=10\\times2{,}000=20{,}000",
    "\\text{Overall mean}=\\frac{39{,}800}{1{,}000}=39.8"
  ],
  [
    "\\mathrm{Gain}(A)=0.6",
    "\\mathrm{Gain}(B+C)=0.4+0.4=0.8",
    "\\text{Estimated advantage}=0.2\\text{ facts}"
  ],
  [
    "\\text{Combined mean}=\\frac{2+4+12}{3}=6",
    "\\text{Leaky distance}=12-6=6",
    "\\text{Honest distance}=12-3=9"
  ],
  [
    "\\text{Mean}=\\frac{94\\times180+6\\times500}{100}",
    "\\text{Mean}=199.2\\,\\mathrm{ms}",
    "p_{95}=\\text{time at rank 95}=500\\,\\mathrm{ms}"
  ],
  [
    "\\mathrm{Precision}@4=\\frac34=75\\%",
    "\\mathrm{Precision}@5=\\frac45=80\\%",
    "\\mathrm{Recall}@5=\\frac44=100\\%"
  ],
  [
    "\\text{Pooled}=\\frac{72+0}{90+10}=72\\%",
    "\\text{Equal-user}=\\frac{72/90+0/10}{2}=40\\%",
    "\\text{Relative lift}=\\frac{72-60}{60}=20\\%"
  ]
];
const inlineMath = {
  "12 × 5": "12\\times5",
  "12 × 3": "12\\times3",
  "5 × 3": "5\\times3",
  "p = 0.8, y = 0 and x = −2": "p=0.8,\\ y=0,\\ x=-2",
  "dL/dw": "\\frac{dL}{dw}",
  "a = 0.8, b = 0.6, xₜ = 2": "a=0.8,\\ b=0.6,\\ x_t=2",
  "z = 0": "z=0",
  "x = 0": "x=0",
  "p − y": "p-y",
  "feature ≤ cut": "\\text{feature}\\le\\text{cut}",
  "√a": "\\sqrt a",
  "√(1 − a)": "\\sqrt{1-a}",
  "a = 0.25": "a=0.25",
  "k ≥ 0": "k\\ge0",
  "k ≥ 2": "k\\ge2",
  "days ≥ 1": "\\text{days}\\ge1",
  "x = (3, 5)": "x=(3,5)",
  "u = (2, 0)": "u=(2,0)",
  "x = 1": "x=1",
  "p = 0.5": "p=0.5",
  "x = 3 and w = 2": "x=3,\\ w=2",
  "3×3": "3\\times3",
  "n = 1, 5, 30": "n\\in\\{1,5,30\\}",
  "k = 1/5/25": "k\\in\\{1,5,25\\}",
  "α = 0.05": "\\alpha=0.05",
  "power = 0.8": "\\text{power}=0.8",
  "O(n²)": "O(n^2)",
  "O(n log k)": "O(n\\log k)",
  "O(n log n)": "O(n\\log n)",
  "O(n)": "O(n)",
  "O(1)": "O(1)",
  "O(log n)": "O(\\log n)",
  "O(k)": "O(k)",
  "±ε": "\\pm\\varepsilon",
  "2ε": "2\\varepsilon",
  "m × n": "m\\times n",
  "visitors × conversion × average order value": "\\text{visitors}\\times\\text{conversion}\\times\\text{average order value}",
  "h = ax + b": "h=ax+b",
  "ch + d": "ch+d",
  "x = 2": "x=2",
  "h = max(0, x − 2)": "h=\\max(0,x-2)",
  "y = 3h + 1": "y=3h+1",
  "x = 1, 2 and 3": "x\\in\\{1,2,3\\}",
  "z = wx + b": "z=wx+b",
  "p = 1/(1 + exp(−z))": "p=\\frac{1}{1+\\exp(-z)}",
  "−ln p": "-\\ln p",
  "−ln(1 − p)": "-\\ln(1-p)",
  "L = −y ln p − (1 − y) ln(1 − p)": "L=-y\\ln p-(1-y)\\ln(1-p)",
  "p(1 − p)/n": "\\frac{p(1-p)}{n}",
  "p(1 − p)": "p(1-p)",
  "1 − p": "1-p",
  "dz/dw = x": "\\frac{dz}{dw}=x",
  "y = 1": "y=1",
  "A = 2 and M = 8": "A=2,\\ M=8",
  "hₜ = tanh(Whₜ₋₁ + Uxₜ + b)": "h_t=\\tanh(Wh_{t-1}+Ux_t+b)",
  "0, ln 3 and 10": "0,\\ln 3,10",
  "min(8, 5)/10 = 0.5": "\\frac{\\min(8,5)}{10}=0.5",
  "xₜ = a x₀ + b ε": "x_t=a x_0+b\\varepsilon",
  "a² + b² = 1": "a^2+b^2=1",
  "512 × 512": "512\\times512",
  "512 × 8": "512\\times8",
  "8 × 512": "8\\times512",
  "ceil(0.95 × n)": "\\lceil0.95n\\rceil",
  "floor((width + 2*padding - kernel)/stride) + 1": "\\lfloor (W+2P-K)/S\\rfloor+1",
  "x = (2, 1)": "x=(2,1)",
  "2 × 2 − 1 − 1 = 2": "2\\times2-1-1=2",
  "−1 × 2 + 1 = −1": "-1\\times2+1=-1",
  "x = 3, w = b = 0": "x=3,\\ w=b=0",
  "z = 0 → p = 0.5": "z=0\\Rightarrow p=0.5",
  "0.5 − 1 = −0.5": "0.5-1=-0.5",
  "−0.5 × 3 = −1.5": "-0.5\\times3=-1.5",
  "h = 5": "h=5",
  "F(5) = −2": "F(5)=-2",
  "5 + (−2) = 3": "5+(-2)=3",
  "70% × 2 = 1.40": "70\\%\\times2=1.40",
  "30% × 8 = 2.40": "30\\%\\times8=2.40",
  "x₀ = 2": "x_0=2",
  "xₜ = 1.0": "x_t=1.0",
  "0.8 × 2 = 1.6": "0.8\\times2=1.6",
  "0.6 × (−1) = −0.6": "0.6\\times(-1)=-0.6",
  "12 − 3 = 9": "12-3=9",
  "Gain ≥ 2 points": "\\text{Gain}\\ge 2\\text{ points}",
  "p95 ≤ 250 ms": "p_{95}\\le250\\,\\mathrm{ms}"
};
const topicAtlas = {
  "comprehensions": {
    "id": "comprehensions",
    "week": 1,
    "track": "Python",
    "icon": 5,
    "title": "Comprehensions",
    "resource": {
      "author": "Python",
      "label": "Comprehensions",
      "url": "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions",
      "type": "Read"
    }
  },
  "generators": {
    "id": "generators",
    "week": 1,
    "track": "Python",
    "icon": 5,
    "title": "Generators",
    "resource": {
      "author": "Python",
      "label": "Generators",
      "url": "https://docs.python.org/3/tutorial/classes.html#generators",
      "type": "Read"
    }
  },
  "decorators": {
    "id": "decorators",
    "week": 1,
    "track": "Python",
    "icon": 5,
    "title": "Decorators",
    "resource": {
      "author": "Python",
      "label": "Decorators",
      "url": "https://docs.python.org/3/glossary.html#term-decorator",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "Harvard CS50P",
      "label": "Functions and variables · follow the first function call",
      "url": "https://cs50.harvard.edu/python/weeks/0/"
    }
  },
  "dataclasses": {
    "id": "dataclasses",
    "week": 1,
    "track": "Python",
    "icon": 5,
    "title": "Dataclasses",
    "resource": {
      "author": "Python",
      "label": "Dataclasses",
      "url": "https://docs.python.org/3/library/dataclasses.html",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "Harvard CS50P",
      "label": "Classes and objects · trace the constructor",
      "url": "https://cs50.harvard.edu/python/weeks/8/"
    }
  },
  "python-muscle-memory": {
    "id": "python-muscle-memory",
    "week": 1,
    "track": "Python",
    "icon": 5,
    "title": "Python muscle memory",
    "resource": {
      "author": "Python",
      "label": "Python muscle memory",
      "url": "https://docs.python.org/3/tutorial/",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "Harvard CS50P",
      "label": "Functions and variables · follow the first function call",
      "url": "https://cs50.harvard.edu/python/weeks/0/"
    }
  },
  "week-01": {
    "id": "week-01",
    "week": 1,
    "track": "Python",
    "icon": 5,
    "title": "CSV validation",
    "resource": {
      "type": "Watch",
      "author": "Harvard CS50P",
      "label": "Functions and variables · follow the first function call",
      "url": "https://cs50.harvard.edu/python/weeks/0/"
    }
  },
  "dsa-01": {
    "id": "dsa-01",
    "week": 1,
    "track": "Algorithms",
    "icon": 4,
    "title": "Hash maps & sets",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 4",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "MIT 6.006",
      "label": "Hashing · follow a dictionary lookup",
      "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/"
    }
  },
  "week-02": {
    "id": "week-02",
    "week": 2,
    "track": "Data Science",
    "icon": 0,
    "title": "Joining tables",
    "resource": {
      "type": "Read",
      "author": "pandas",
      "label": "Concatenate versus merge · follow the air quality example",
      "url": "https://pandas.pydata.org/docs/getting_started/intro_tutorials/08_combine_dataframes.html"
    }
  },
  "dsa-02": {
    "id": "dsa-02",
    "week": 2,
    "track": "Algorithms",
    "icon": 4,
    "title": "Prefix products & grids",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 9",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-03": {
    "id": "week-03",
    "week": 3,
    "track": "Data Science",
    "icon": 0,
    "title": "Revenue and conversion",
    "resource": {
      "type": "Read",
      "author": "Amplitude",
      "label": "Retention calculation · compare denominators",
      "url": "https://www.amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-calculation"
    }
  },
  "dsa-03": {
    "id": "dsa-03",
    "week": 3,
    "track": "Algorithms",
    "icon": 4,
    "title": "Two pointers",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 8",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-04": {
    "id": "week-04",
    "week": 4,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Dense layers",
    "resource": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "What is a neural network? · trace one digit",
      "url": "https://www.3blue1brown.com/lessons/neural-networks/"
    }
  },
  "dsa-04": {
    "id": "dsa-04",
    "week": 4,
    "track": "Algorithms",
    "icon": 4,
    "title": "Sliding windows",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 8",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "MIT 6.006",
      "label": "Hashing · follow a dictionary lookup",
      "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/"
    }
  },
  "week-05": {
    "id": "week-05",
    "week": 5,
    "track": "Classical ML",
    "icon": 2,
    "title": "Logistic regression",
    "resource": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "Backpropagation · follow one weight",
      "url": "https://www.3blue1brown.com/lessons/backpropagation/"
    }
  },
  "dsa-05": {
    "id": "dsa-05",
    "week": 5,
    "track": "Algorithms",
    "icon": 4,
    "title": "Stacks & queues",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 4",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-06": {
    "id": "week-06",
    "week": 6,
    "track": "Classical ML",
    "icon": 2,
    "title": "Validation splits",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Splitting datasets · training, validation and test",
      "url": "https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets"
    }
  },
  "dsa-06": {
    "id": "dsa-06",
    "week": 6,
    "track": "Algorithms",
    "icon": 4,
    "title": "Monotonic stacks & list links",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 8",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-07": {
    "id": "week-07",
    "week": 7,
    "track": "Classical ML",
    "icon": 2,
    "title": "Gradient boosting",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Gradient boosted trees · work through the residuals",
      "url": "https://developers.google.com/machine-learning/decision-forests/intro-to-gbdt"
    }
  },
  "dsa-07": {
    "id": "dsa-07",
    "week": 7,
    "track": "Algorithms",
    "icon": 4,
    "title": "Linked lists & cycles",
    "resource": {
      "author": "CP Algorithms",
      "label": "Cycle detection",
      "url": "https://cp-algorithms.com/others/tortoise_and_hare.html",
      "type": "Read"
    }
  },
  "week-08": {
    "id": "week-08",
    "week": 8,
    "track": "Classical ML",
    "icon": 2,
    "title": "Decision thresholds",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Precision and recall · interpret a confusion matrix",
      "url": "https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall"
    }
  },
  "dsa-08": {
    "id": "dsa-08",
    "week": 8,
    "track": "Algorithms",
    "icon": 4,
    "title": "Binary search",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 3",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-09": {
    "id": "week-09",
    "week": 9,
    "track": "Data Science",
    "icon": 0,
    "title": "Sequential experiments",
    "resource": {
      "type": "Read",
      "author": "Experimentation Platform",
      "label": "A/B testing intuition busters · pick one surprising case",
      "url": "https://exp-platform.com/abtestingintuitionbusters/"
    }
  },
  "dsa-09": {
    "id": "dsa-09",
    "week": 9,
    "track": "Algorithms",
    "icon": 4,
    "title": "Search on answers & recursion",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 3",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-10": {
    "id": "week-10",
    "week": 10,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Causal attention",
    "resource": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "Attention · trace queries, keys and values",
      "url": "https://www.3blue1brown.com/lessons/attention/"
    }
  },
  "dsa-10": {
    "id": "dsa-10",
    "week": 10,
    "track": "Algorithms",
    "icon": 4,
    "title": "Tree traversals",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 14",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-11": {
    "id": "week-11",
    "week": 11,
    "track": "Classical ML",
    "icon": 2,
    "title": "Retrieval and ranking",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Collaborative filtering · inspect the feedback matrix",
      "url": "https://developers.google.com/machine-learning/recommendation/collaborative/basics"
    }
  },
  "dsa-11": {
    "id": "dsa-11",
    "week": 11,
    "track": "Algorithms",
    "icon": 4,
    "title": "BSTs & tree reconstruction",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 9",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-12": {
    "id": "week-12",
    "week": 12,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Diffusion",
    "resource": {
      "type": "Read",
      "author": "Hugging Face",
      "label": "Diffusion introduction · focus on the noise schedule",
      "url": "https://huggingface.co/learn/computer-vision-course/en/unit5/generative-models/diffusion-models/introduction"
    }
  },
  "dsa-12": {
    "id": "dsa-12",
    "week": 12,
    "track": "Algorithms",
    "icon": 4,
    "title": "Heaps & top K",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 4",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-13": {
    "id": "week-13",
    "week": 13,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Retrieval-augmented generation",
    "resource": {
      "type": "Watch",
      "author": "Full Stack Deep Learning",
      "label": "Augmented language models · retrieval section",
      "url": "https://fullstackdeeplearning.com/llm-bootcamp/spring-2023/augmented-language-models/"
    }
  },
  "dsa-13": {
    "id": "dsa-13",
    "week": 13,
    "track": "Algorithms",
    "icon": 4,
    "title": "Scheduling & intervals",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 6",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-14": {
    "id": "week-14",
    "week": 14,
    "track": "Engineering",
    "icon": 6,
    "title": "Safe retries",
    "resource": {
      "type": "Read",
      "author": "Apache Airflow",
      "label": "DAG runs and retries",
      "url": "https://airflow.apache.org/docs/apache-airflow/stable/index.html"
    }
  },
  "dsa-14": {
    "id": "dsa-14",
    "week": 14,
    "track": "Algorithms",
    "icon": 4,
    "title": "Greedy decisions",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 6",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-15": {
    "id": "week-15",
    "week": 15,
    "track": "Engineering",
    "icon": 6,
    "title": "Serving contracts",
    "resource": {
      "type": "Watch",
      "author": "Full Stack Deep Learning",
      "label": "Deployment · batch versus real time",
      "url": "https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/"
    }
  },
  "dsa-15": {
    "id": "dsa-15",
    "week": 15,
    "track": "Algorithms",
    "icon": 4,
    "title": "Graph traversal",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 12",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-16": {
    "id": "week-16",
    "week": 16,
    "track": "Projects",
    "icon": 7,
    "title": "Capstone baseline",
    "resource": {
      "type": "Watch",
      "author": "Full Stack Deep Learning",
      "label": "When to use ML · project selection",
      "url": "https://fullstackdeeplearning.com/course/2022/lecture-1-course-vision-and-when-to-use-ml/"
    }
  },
  "dsa-16": {
    "id": "dsa-16",
    "week": 16,
    "track": "Algorithms",
    "icon": 4,
    "title": "Dependencies & paths",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 16",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-17": {
    "id": "week-17",
    "week": 17,
    "track": "Projects",
    "icon": 7,
    "title": "Feature leakage",
    "resource": {
      "type": "Read",
      "author": "scikit-learn",
      "label": "Common pitfalls · leakage and inconsistent preprocessing",
      "url": "https://scikit-learn.org/stable/common_pitfalls.html"
    }
  },
  "dsa-17": {
    "id": "dsa-17",
    "week": 17,
    "track": "Algorithms",
    "icon": 4,
    "title": "Dynamic programming · states",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 7",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-18": {
    "id": "week-18",
    "week": 18,
    "track": "Projects",
    "icon": 7,
    "title": "Rollback criteria",
    "resource": {
      "type": "Watch",
      "author": "Full Stack Deep Learning",
      "label": "Continual learning · when to update",
      "url": "https://fullstackdeeplearning.com/course/2022/lecture-6-continual-learning/"
    }
  },
  "dsa-18": {
    "id": "dsa-18",
    "week": 18,
    "track": "Algorithms",
    "icon": 4,
    "title": "Dynamic programming · transitions",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 7",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "week-19": {
    "id": "week-19",
    "week": 19,
    "track": "Classical ML",
    "icon": 2,
    "title": "Precision at k",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Candidate generation · the stages of a recommendation",
      "url": "https://developers.google.com/machine-learning/recommendation/overview/candidate-generation"
    }
  },
  "dsa-19": {
    "id": "dsa-19",
    "week": 19,
    "track": "Algorithms",
    "icon": 4,
    "title": "Timed mock · strings",
    "resource": {
      "author": "CP Algorithms",
      "label": "Palindromes",
      "url": "https://cp-algorithms.com/string/manacher.html",
      "type": "Read"
    }
  },
  "week-20": {
    "id": "week-20",
    "week": 20,
    "track": "Projects",
    "icon": 7,
    "title": "Reproducible reporting",
    "resource": {
      "type": "Read",
      "author": "Harvard Careers",
      "label": "Interview preparation · rehearse one answer aloud",
      "url": "https://careerservices.fas.harvard.edu/ai-interviews-and-offers/"
    }
  },
  "dsa-20": {
    "id": "dsa-20",
    "week": 20,
    "track": "Algorithms",
    "icon": 4,
    "title": "Final mock · sequences",
    "resource": {
      "author": "Competitive Programmer’s Handbook",
      "label": "Chapter 7",
      "url": "https://cses.fi/book/book.pdf",
      "type": "Read"
    }
  },
  "lab-linear-algebra": {
    "id": "lab-linear-algebra",
    "week": 4,
    "track": "Mathematics",
    "icon": 1,
    "title": "Vector projections",
    "resource": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "Linear transformations · follow the basis vectors",
      "url": "https://www.3blue1brown.com/lessons/linear-transformations"
    }
  },
  "lab-calculus": {
    "id": "lab-calculus",
    "week": 5,
    "track": "Mathematics",
    "icon": 1,
    "title": "The chain rule",
    "resource": {
      "author": "3Blue1Brown",
      "label": "The derivative",
      "url": "https://www.3blue1brown.com/lessons/derivatives",
      "type": "Watch"
    }
  },
  "lab-probability-statistics": {
    "id": "lab-probability-statistics",
    "week": 3,
    "track": "Mathematics",
    "icon": 1,
    "title": "Sampling error",
    "resource": {
      "type": "Read",
      "author": "Brown University",
      "label": "Seeing Theory · probability and distributions",
      "url": "https://seeing-theory.brown.edu/"
    }
  },
  "lab-dev-setup-tooling": {
    "id": "lab-dev-setup-tooling",
    "week": 1,
    "track": "Python",
    "icon": 5,
    "title": "Virtual environments",
    "resource": {
      "author": "Python",
      "label": "Virtual environments",
      "url": "https://docs.python.org/3/tutorial/venv.html",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "Harvard CS50P",
      "label": "Unit tests · think of a failing example first",
      "url": "https://cs50.harvard.edu/python/weeks/5/"
    }
  },
  "lab-git": {
    "id": "lab-git",
    "week": 1,
    "track": "Engineering",
    "icon": 6,
    "title": "Git snapshots",
    "resource": {
      "author": "Git",
      "label": "Recording changes",
      "url": "https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository",
      "type": "Read"
    }
  },
  "lab-from-scratch": {
    "id": "lab-from-scratch",
    "week": 4,
    "track": "Classical ML",
    "icon": 2,
    "title": "Linear regression",
    "resource": {
      "author": "scikit-learn",
      "label": "Linear models",
      "url": "https://scikit-learn.org/stable/modules/linear_model.html",
      "type": "Read"
    }
  },
  "lab-theory-metrics": {
    "id": "lab-theory-metrics",
    "week": 8,
    "track": "Classical ML",
    "icon": 2,
    "title": "Precision, recall and F1",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Precision and recall · interpret a confusion matrix",
      "url": "https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall"
    }
  },
  "lab-pipeline-mastery": {
    "id": "lab-pipeline-mastery",
    "week": 2,
    "track": "Data Science",
    "icon": 0,
    "title": "Missing values",
    "resource": {
      "type": "Read",
      "author": "scikit-learn",
      "label": "Common pitfalls · leakage and inconsistent preprocessing",
      "url": "https://scikit-learn.org/stable/common_pitfalls.html"
    }
  },
  "lab-week-4-5-fundamentals": {
    "id": "lab-week-4-5-fundamentals",
    "week": 4,
    "track": "Neural Networks",
    "icon": 3,
    "title": "The ReLU activation",
    "resource": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "What is a neural network? · trace one digit",
      "url": "https://www.3blue1brown.com/lessons/neural-networks/"
    }
  },
  "lab-week-6-7-pytorch-cnns": {
    "id": "lab-week-6-7-pytorch-cnns",
    "week": 7,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Convolutional filters",
    "resource": {
      "type": "Read",
      "author": "Stanford CS231n",
      "label": "Convolutions · use the receptive field diagrams",
      "url": "https://cs231n.github.io/convolutional-networks/"
    }
  },
  "lab-week-9-11-sequences-transformers": {
    "id": "lab-week-9-11-sequences-transformers",
    "week": 10,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Masked softmax",
    "resource": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "Attention · trace queries, keys and values",
      "url": "https://www.3blue1brown.com/lessons/attention/"
    }
  },
  "lab-week-8-13-modern-dl": {
    "id": "lab-week-8-13-modern-dl",
    "week": 8,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Embeddings and similarity",
    "resource": {
      "type": "Read",
      "author": "Google Research",
      "label": "SimCLR · two views of the same image",
      "url": "https://research.google/blog/advancing-self-supervised-and-semi-supervised-learning-with-simclr/"
    }
  },
  "lab-week-6-8-regularization": {
    "id": "lab-week-6-8-regularization",
    "week": 6,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Regularization",
    "resource": {
      "author": "Dive into Deep Learning",
      "label": "Dropout",
      "url": "https://d2l.ai/chapter_multilayer-perceptrons/dropout.html",
      "type": "Read"
    }
  },
  "lab-sql": {
    "id": "lab-sql",
    "week": 19,
    "track": "SQL",
    "icon": 8,
    "title": "Window functions",
    "resource": {
      "type": "Watch",
      "author": "Harvard CS50 SQL",
      "label": "Relating · keys and joins",
      "url": "https://cs50.harvard.edu/sql/weeks/1/"
    }
  },
  "lab-pipelines-orchestration": {
    "id": "lab-pipelines-orchestration",
    "week": 14,
    "track": "Engineering",
    "icon": 6,
    "title": "Data partitions",
    "resource": {
      "type": "Read",
      "author": "Apache Airflow",
      "label": "DAG runs and retries",
      "url": "https://airflow.apache.org/docs/apache-airflow/stable/index.html"
    }
  },
  "lab-spark": {
    "id": "lab-spark",
    "week": 14,
    "track": "Engineering",
    "icon": 6,
    "title": "Spark and skew",
    "resource": {
      "type": "Read",
      "author": "Apache Spark",
      "label": "DataFrames · group and aggregate",
      "url": "https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html"
    }
  },
  "lab-docker-serving": {
    "id": "lab-docker-serving",
    "week": 15,
    "track": "Engineering",
    "icon": 6,
    "title": "Docker and inference",
    "resource": {
      "author": "Docker",
      "label": "Containers",
      "url": "https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "Full Stack Deep Learning",
      "label": "Deployment · batch versus real time",
      "url": "https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/"
    }
  },
  "lab-mlops-cloud": {
    "id": "lab-mlops-cloud",
    "week": 15,
    "track": "Engineering",
    "icon": 6,
    "title": "Model monitoring",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Monitoring pipelines · training and serving skew",
      "url": "https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring"
    },
    "video": {
      "type": "Watch",
      "author": "Full Stack Deep Learning",
      "label": "Continual learning · when to update",
      "url": "https://fullstackdeeplearning.com/course/2022/lecture-6-continual-learning/"
    }
  },
  "lab-power-design": {
    "id": "lab-power-design",
    "week": 9,
    "track": "Data Science",
    "icon": 0,
    "title": "Experiment design",
    "resource": {
      "type": "Read",
      "author": "Experimentation Platform",
      "label": "A/B testing intuition busters · pick one surprising case",
      "url": "https://exp-platform.com/abtestingintuitionbusters/"
    }
  },
  "lab-analysis-traps": {
    "id": "lab-analysis-traps",
    "week": 3,
    "track": "Data Science",
    "icon": 0,
    "title": "Traffic mix",
    "resource": {
      "type": "Read",
      "author": "Experimentation Platform",
      "label": "A/B testing intuition busters · pick one surprising case",
      "url": "https://exp-platform.com/abtestingintuitionbusters/"
    }
  },
  "lab-causal": {
    "id": "lab-causal",
    "week": 9,
    "track": "Data Science",
    "icon": 0,
    "title": "Causal inference",
    "resource": {
      "author": "Brady Neal",
      "label": "Causal inference",
      "url": "https://www.bradyneal.com/causal-inference-course",
      "type": "Watch"
    }
  },
  "lab-forecasting": {
    "id": "lab-forecasting",
    "week": 10,
    "track": "Classical ML",
    "icon": 2,
    "title": "Seasonal forecasting",
    "resource": {
      "type": "Read",
      "author": "scikit-learn",
      "label": "TimeSeriesSplit · compare the expanding training windows",
      "url": "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html"
    }
  },
  "lab-recommender-systems": {
    "id": "lab-recommender-systems",
    "week": 11,
    "track": "Classical ML",
    "icon": 2,
    "title": "Recommender systems",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Collaborative filtering · inspect the feedback matrix",
      "url": "https://developers.google.com/machine-learning/recommendation/collaborative/basics"
    }
  },
  "lab-ml-system-design": {
    "id": "lab-ml-system-design",
    "week": 16,
    "track": "Engineering",
    "icon": 6,
    "title": "ML system design",
    "resource": {
      "type": "Read",
      "author": "Google ML",
      "label": "Rules of ML · inspect the first pipeline rules",
      "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
    },
    "video": {
      "type": "Watch",
      "author": "Full Stack Deep Learning",
      "label": "Deployment · batch versus real time",
      "url": "https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/"
    }
  },
  "lab-whiteboard-derivations": {
    "id": "lab-whiteboard-derivations",
    "week": 5,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Backpropagation",
    "resource": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "The calculus of backpropagation · chain rule",
      "url": "https://www.3blue1brown.com/lessons/backpropagation-calculus/"
    }
  },
  "lab-behavioral-process": {
    "id": "lab-behavioral-process",
    "week": 20,
    "track": "Projects",
    "icon": 7,
    "title": "Portfolio interviews",
    "resource": {
      "type": "Read",
      "author": "UC Berkeley",
      "label": "Interview preparation · build a practice routine",
      "url": "https://career.berkeley.edu/prepare-for-success/interviewing/interview-preparation/"
    }
  },
  "lab-broadcasting": {
    "id": "lab-broadcasting",
    "week": 2,
    "track": "Data Science",
    "icon": 0,
    "title": "NumPy broadcasting",
    "resource": {
      "author": "NumPy",
      "label": "Broadcasting",
      "url": "https://numpy.org/doc/stable/user/basics.broadcasting.html",
      "type": "Read"
    }
  },
  "lab-trees": {
    "id": "lab-trees",
    "week": 6,
    "track": "Classical ML",
    "icon": 2,
    "title": "Decision trees",
    "resource": {
      "author": "scikit-learn",
      "label": "Decision trees",
      "url": "https://scikit-learn.org/stable/modules/tree.html",
      "type": "Read"
    }
  },
  "lab-training-loop": {
    "id": "lab-training-loop",
    "week": 6,
    "track": "Neural Networks",
    "icon": 3,
    "title": "PyTorch training loop",
    "resource": {
      "author": "PyTorch",
      "label": "Optimization",
      "url": "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "Andrej Karpathy",
      "label": "Zero to Hero · micrograd, then makemore parts 1–3",
      "url": "https://karpathy.ai/zero-to-hero.html"
    }
  },
  "lab-recurrence": {
    "id": "lab-recurrence",
    "week": 9,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Recurrent networks",
    "resource": {
      "author": "Dive into Deep Learning",
      "label": "RNNs",
      "url": "https://d2l.ai/chapter_recurrent-neural-networks/rnn.html",
      "type": "Read"
    }
  },
  "lab-transformer": {
    "id": "lab-transformer",
    "week": 11,
    "track": "Neural Networks",
    "icon": 3,
    "title": "Transformer blocks",
    "resource": {
      "author": "Dive into Deep Learning",
      "label": "Transformers",
      "url": "https://d2l.ai/chapter_attention-mechanisms-and-transformers/transformer.html",
      "type": "Read"
    },
    "video": {
      "type": "Watch",
      "author": "3Blue1Brown",
      "label": "GPT · follow a token through the Transformer",
      "url": "https://www.3blue1brown.com/lessons/gpt"
    }
  }
};
const companionLabs = {
  "comprehensions": {
    "prompt": "Return sorted unique lowercase tags from nested lists. Trim spaces and skip blanks.",
    "lesson": "Each for clause adds a loop, in the same order as nested statements. Filtering after normalization catches whitespace-only tags.",
    "hint": "Build a set inside sorted. Strip before testing truthiness.",
    "setup": "def tags(rows):\n    return ...",
    "project": "Index article tags by article number. Keep repeated tags within one article from inflating its count.",
    "solution": "def tags(rows):\n    return sorted({t.strip().lower() for row in rows for t in row if t.strip()})",
    "claim": "Filtering tags with if t before stripping always removes whitespace-only tags.",
    "correct": false
  },
  "generators": {
    "prompt": "Take up to limit items from an iterator. Return a list without consuming an extra item.",
    "lesson": "The cursor lives in the iterator. Testing a break condition inside a for loop may consume the next item before the test.",
    "hint": "Slice the stream with itertools.islice. Try next on the original iterator afterward.",
    "setup": "def prefix(values, limit):\n    return ...",
    "project": "Page a stream of log records in blocks of ten. Show that combining two pages loses no records.",
    "solution": "def prefix(values, limit):\n    from itertools import islice\n    return list(islice(values, limit))",
    "claim": "An iterator can lose one item when you break inside a for loop after fetching it.",
    "correct": true
  },
  "decorators": {
    "prompt": "Call fn with no arguments. Retry once on ValueError only. Return None if both attempts fail.",
    "lesson": "A wrapper controls how often a callable runs. Retrying a function with side effects can duplicate work if the first call partially succeeded.",
    "hint": "Catch ValueError around each call. Stop at the first return.",
    "setup": "def retry_once(fn):\n    return ...",
    "project": "Turn this into a decorator that preserves the function name and accepts keyword arguments. Demonstrate that a TypeError escapes.",
    "solution": "def retry_once(fn):\n    for _ in range(2):\n        try: return fn()\n        except ValueError: pass\n    return None",
    "claim": "A retry wrapper guarantees a payment operation happens exactly once.",
    "correct": false
  },
  "dataclasses": {
    "prompt": "Use a dataclass for (sku, units, price). Return the total value in cents.",
    "lesson": "Converting tuples into records fixes the field order at a single boundary. Named attributes make the difference between unit price and line total explicit.",
    "hint": "Construct one Item per row with Item(*row). Multiply its two numeric fields.",
    "setup": "def inventory(rows):\n    return ...",
    "project": "Design an immutable SKU and a mutable basket. Demonstrate independent baskets and reject negative quantities.",
    "solution": "def inventory(rows):\n    from dataclasses import dataclass\n    @dataclass\n    class Item:\n        sku: str\n        units: int\n        price: int\n    return sum(i.units*i.price for i in map(lambda r: Item(*r),rows))",
    "claim": "Named fields help distinguish a product quantity from its unit price when computing inventory value.",
    "correct": true
  },
  "python-muscle-memory": {
    "prompt": "For (name, points) pairs return sorted distinct uppercased, trimmed names tied for highest score. Empty input gives [].",
    "lesson": "Aggregation loses row identity. Compute the maximum before filtering so tied results survive. Use a collection that can be read twice.",
    "hint": "Guard the empty case, compute the maximum once, then normalize the ties in a set.",
    "setup": "def leaders(rows):\n    return ...",
    "project": "Replace the list with a one-pass stream of score records. Store only the leading group and instrument the number of records read.",
    "solution": "def leaders(rows):\n    if not rows: return []\n    best=max(n for _,n in rows)\n    return sorted({s.strip().upper() for s,n in rows if n==best})",
    "claim": "Keeping only the first maximum-scoring row preserves every tied leader.",
    "correct": false
  },
  "week-01": {
    "prompt": "Return 1-based positions of repeated nonblank IDs after trimming and case folding.",
    "lesson": "A row can be valid in isolation and still violate a unique key across a file. Decide how to normalize a key before comparing records.",
    "hint": "Keep a seen set. Record only occurrences after the first.",
    "setup": "def duplicates(ids):\n    return ...",
    "project": "Audit two CSV batches where a duplicate spans the boundary. Report the first and repeated line numbers together.",
    "solution": "def duplicates(ids):\n    seen=set()\n    out=[]\n    for i,s in enumerate(ids,1):\n        k=s.strip().casefold()\n        if k and k in seen: out.append(i)\n        if k: seen.add(k)\n    return out",
    "claim": "Two individually valid CSV rows may violate a uniqueness constraint together.",
    "correct": true
  },
  "week-02": {
    "prompt": "Count rows in a left join of two lists of non-null keys. Preserve duplicate matches.",
    "lesson": "A key with m rows on the left and n matches on the right generates m times n pairs. Zero matches still produce one row per left record.",
    "hint": "Count the right keys once, then sum at least one match per left record.",
    "setup": "def join_size(left, right):\n    return ...",
    "project": "Show how joining order lines to payments can inflate revenue. Aggregate payments first and reconcile the totals.",
    "solution": "def join_size(left, right):\n    from collections import Counter\n    counts=Counter(right)\n    return sum(max(1,counts[k]) for k in left)",
    "claim": "Two left rows and three right rows for one key produce only three rows in a left join.",
    "correct": false
  },
  "week-03": {
    "prompt": "Return net revenue divided by the number of orders, including zero and refunded orders. Return None for no orders.",
    "lesson": "The denominator determines the business question. Excluding refunds describes retained purchases, while net revenue per placed order includes cancellations.",
    "hint": "Count the original rows. Sum signed values before division.",
    "setup": "def aov(orders):\n    return ...",
    "project": "Construct two days where revenue rises and average order value falls. Reconcile the change with order count.",
    "solution": "def aov(orders):\n    return sum(orders)/len(orders) if orders else None",
    "claim": "Removing refunded orders can change both the numerator and denominator of average order value.",
    "correct": true
  },
  "week-04": {
    "prompt": "Sum a rectangular batch of output gradients by column to get the bias gradient. Return [] for an empty batch.",
    "lesson": "The same bias is added to every example. Its derivative receives one contribution from each row, even when two rows cancel.",
    "hint": "Transpose with zip(*upstream) and reduce each column.",
    "setup": "def bias_grad(upstream):\n    return ...",
    "project": "Check the bias gradient of a two-output linear layer numerically. Contrast summed and averaged losses.",
    "solution": "def bias_grad(upstream):\n    return [sum(col) for col in zip(*upstream)]",
    "claim": "If a shared bias receives gradients of 2 and −2, the absolute gradient contributions should be added to get 4.",
    "correct": false
  },
  "week-05": {
    "prompt": "Return binary cross entropy from a logit z and a label 0 or 1. Handle logits of magnitude 1000.",
    "lesson": "Taking a logarithm after a sigmoid can lose all precision. Separating the positive linear part of softplus keeps the exponential argument nonpositive.",
    "hint": "Use max(z,0) minus y times z, then add log1p(exp(-abs(z))).",
    "setup": "def logloss(z, y):\n    return ...",
    "project": "Plot the loss for both labels over logits from −20 to 20. Compare its numerical slope with the logistic gradient.",
    "solution": "def logloss(z, y):\n    import math\n    return max(z,0)-y*z+math.log1p(math.exp(-abs(z)))",
    "claim": "Binary cross entropy for a very wrong confident logit can remain finite even when the computed sigmoid rounds to zero.",
    "correct": true
  },
  "week-06": {
    "prompt": "Keep training IDs in order, including repeats, except IDs present in validation.",
    "lesson": "Random rows can split the same person across both sides. A group holdout measures performance on unseen people, which is a different target from future rows for known people.",
    "hint": "Materialize only validation IDs as a set. Iterate the original training list.",
    "setup": "def purge(train, valid):\n    return ...",
    "project": "Compare a row split with a user split on repeated customers. Report overlap, sample size and which deployment each split represents.",
    "solution": "def purge(train, valid):\n    blocked=set(valid)\n    return [x for x in train if x not in blocked]",
    "claim": "A random split of individual transactions guarantees no customer appears on both sides.",
    "correct": false
  },
  "week-07": {
    "prompt": "Return the reduction in summed squared errors from adding the mean residual to all predictions. Return 0 for no rows.",
    "lesson": "The best constant adjustment for squared error is the average residual. Summing its squared effect over the leaf gives the training gain before shrinkage.",
    "hint": "Square the residual sum and divide by the number of examples.",
    "setup": "def leaf_gain(errors):\n    return ...",
    "project": "Split one leaf in two. Compare the training gain and validation error as you shrink each leaf update.",
    "solution": "def leaf_gain(errors):\n    return sum(errors)**2/len(errors) if errors else 0",
    "claim": "Positive and negative residuals that sum to zero yield a positive squared-error gain from a constant leaf update.",
    "correct": false
  },
  "week-08": {
    "prompt": "Return the cost-optimal probability cutoff for calibrated binary scores. Costs are nonnegative. Return None if both vanish.",
    "lesson": "Choosing positive risks a false alarm on a negative. Choosing negative risks a miss on a positive. Equating the two expected costs gives the decision boundary.",
    "hint": "Divide the false-positive cost by the sum of costs.",
    "setup": "def cutoff(fp, fn):\n    return ...",
    "project": "Compare thresholds for two business teams with different costs. Estimate how many reviews each team needs per day.",
    "solution": "def cutoff(fp, fn):\n    return fp/(fp+fn) if fp+fn else None",
    "claim": "Increasing the cost of a missed positive lowers the optimal cutoff when the false-positive cost is fixed and positive.",
    "correct": true
  },
  "week-09": {
    "prompt": "Assuming independent tests under the null, return the probability of at least one false alarm.",
    "lesson": "It is simpler to multiply the probabilities of no alarm and take the complement. Overlapping sequential samples break the independence assumption.",
    "hint": "Raise one minus alpha to the number of looks.",
    "setup": "def false_alarm(alpha, looks):\n    return ...",
    "project": "Simulate ten independent looks and ten cumulative looks with a fixed seed. Explain why the two false alarm rates differ.",
    "solution": "def false_alarm(alpha, looks):\n    return 1-(1-alpha)**looks",
    "claim": "The independent-look formula is exact for every experiment where each look reuses all earlier observations.",
    "correct": false
  },
  "week-10": {
    "prompt": "For each position return the mean of at most width trailing values including itself. Width is positive.",
    "lesson": "A local causal mask restricts access to nearby history. Early positions have fewer visible keys and must normalize by the actual window length.",
    "hint": "Maintain a running sum. Once full, subtract the value leaving the window.",
    "setup": "def window(values, width):\n    return ...",
    "project": "Change the final token and show that every earlier output is unchanged. Repeat for a centered window and locate the first leak.",
    "solution": "def window(values, width):\n    total=0\n    out=[]\n    for i,v in enumerate(values):\n        total+=v\n        if i>=width: total-=values[i-width]\n        out.append(total/min(width,i+1))\n    return out",
    "claim": "Changing only the last token leaves all earlier outputs of a causal moving average unchanged.",
    "correct": true
  },
  "week-11": {
    "prompt": "Return the fraction of unique relevant items retrieved, or None if relevance is empty.",
    "lesson": "A perfect ranker cannot recover an item missing from its candidate set. Candidate recall caps the achievable recall after ranking.",
    "hint": "Intersect sets before dividing by the size of the relevant set.",
    "setup": "def recall(relevant, candidates):\n    return ...",
    "project": "Compare two candidate pools of different sizes. Plot recall against ranking cost and choose a budget.",
    "solution": "def recall(relevant, candidates):\n    truth=set(relevant)\n    return len(truth.intersection(candidates))/len(truth) if truth else None",
    "claim": "A perfect reranker can restore a relevant document missing from the candidate pool.",
    "correct": false
  },
  "week-12": {
    "prompt": "Invert one noise step with known noise. The clean and noise coefficients are sqrt(alpha) and sqrt(1-alpha). Return None at alpha zero.",
    "lesson": "As the signal coefficient approaches zero, a small noise prediction error becomes a large reconstruction error. At zero the clean sample cannot be identified.",
    "hint": "Subtract the weighted noise before dividing by the signal coefficient.",
    "setup": "def recover(noisy, noise, alpha):\n    return ...",
    "project": "Perturb the noise estimate by 0.1. Tabulate reconstruction error at three signal levels and explain the trend.",
    "solution": "def recover(noisy, noise, alpha):\n    from math import sqrt\n    return (noisy-sqrt(1-alpha)*noise)/sqrt(alpha) if alpha else None",
    "claim": "A small noise-estimation error can have a large reconstruction effect near zero signal strength.",
    "correct": true
  },
  "week-13": {
    "prompt": "Return sorted unique claim IDs missing from the supplied evidence IDs.",
    "lesson": "Retrieval can succeed while the answer makes extra claims. Matching identifiers checks coverage only. It cannot verify that a passage entails the claim.",
    "hint": "Subtract evidence IDs from the set of claim IDs.",
    "setup": "def unsupported(claims, evidence):\n    return ...",
    "project": "Build five question and passage pairs. Label retrieval failure separately from an unsupported answer and show one misleading citation.",
    "solution": "def unsupported(claims, evidence):\n    return sorted(set(claims)-set(evidence))",
    "claim": "An evidence ID in a response proves the cited passage supports that claim.",
    "correct": false
  },
  "week-14": {
    "prompt": "Return count exponential retry delays starting at base, doubling up to cap.",
    "lesson": "A cap bounds the delay of one retry. A separate attempt limit bounds the total wait. Synchronized clients may still overload a service.",
    "hint": "Clamp the first delay too. Double before starting each subsequent attempt.",
    "setup": "def delays(base, cap, count):\n    return ...",
    "project": "Add seeded random jitter and a total deadline. Compare a simulated outage for 100 clients with and without jitter.",
    "solution": "def delays(base, cap, count):\n    return [min(cap,base*2**i) for i in range(count)]",
    "claim": "Capping the delay of each individual retry guarantees a finite total waiting time with unlimited retries.",
    "correct": false
  },
  "week-15": {
    "prompt": "Return a pair of sorted lists of missing and unexpected field names. Required is a list and payload a dictionary.",
    "lesson": "Schema checks separate omitted fields from fields with explicit null values. A value of zero may be valid even when it is false in a Boolean test.",
    "hint": "Compare keys in both directions. Ignore the truthiness of values.",
    "setup": "def contract(required, payload):\n    return ...",
    "project": "Version a request schema when one field changes units. Write one example that must be refused and another that remains compatible.",
    "solution": "def contract(required, payload):\n    r,p=set(required),set(payload)\n    return sorted(r-p),sorted(p-r)",
    "claim": "A required field whose value is zero can still be present and valid.",
    "correct": true
  },
  "week-16": {
    "prompt": "Predict the majority binary class. Break ties in favor of 0. Return None for no labels.",
    "lesson": "A constant classifier gives an interpretable cost floor for a new project. Fit the majority on training data so validation outcomes do not influence it.",
    "hint": "Compare twice the number of ones with the total number of labels.",
    "setup": "def majority(labels):\n    return ...",
    "project": "Evaluate the constant baseline on a rare-event task. Report accuracy and minority recall together.",
    "solution": "def majority(labels):\n    return int(2*sum(labels)>len(labels)) if labels else None",
    "claim": "Predicting the majority class can give high accuracy with zero recall on a rare positive class.",
    "correct": true
  },
  "week-17": {
    "prompt": "Given (name, available_at) pairs, return names available by cutoff, inclusive, in input order.",
    "lesson": "An event timestamp and ingestion timestamp answer different questions. A delayed feature cannot be used until its value actually arrives.",
    "hint": "Filter on the second field before collecting names.",
    "setup": "def available(features, cutoff):\n    return ...",
    "project": "Build a point-in-time join with two revisions to one record. Verify that a later correction cannot rewrite the original prediction.",
    "solution": "def available(features, cutoff):\n    return [name for name,t in features if t<=cutoff]",
    "claim": "A feature recorded after prediction is safe to use whenever the underlying event happened earlier.",
    "correct": false
  },
  "week-18": {
    "prompt": "Return the 1-based end of the first run of n consecutive rates strictly above limit. Return None if absent. Assume n is positive.",
    "lesson": "A consecutive-window rule trades reaction speed for resistance to isolated spikes. A healthy window resets the streak.",
    "hint": "Increment on a breach, otherwise reset to zero. Stop when the streak reaches n.",
    "setup": "def breach(rates, limit, n):\n    return ...",
    "project": "Replay a brief spike and a sustained incident through two alert policies. Report false alarms and minutes to rollback.",
    "solution": "def breach(rates, limit, n):\n    run=0\n    for i,r in enumerate(rates,1):\n        run=run+1 if r>limit else 0\n        if run==n: return i\n    return None",
    "claim": "Requiring consecutive breaches can delay the response to a sustained incident.",
    "correct": true
  },
  "week-19": {
    "prompt": "Return 1 if any of the first k recommendations is relevant, else 0. Assume nonnegative k.",
    "lesson": "A hit rate counts successful sessions. It ignores later relevant results after the first success. Precision rewards additional relevant items.",
    "hint": "Check the intersection of the truncated ranking with the target set.",
    "setup": "def hit_at(ranked, relevant, k):\n    return ...",
    "project": "Create two rankings with equal hit rate but different precision. Explain which measure suits a single-click search page.",
    "solution": "def hit_at(ranked, relevant, k):\n    return int(bool(set(ranked[:k]).intersection(relevant)))",
    "claim": "Moving a second relevant item into the top three always increases hit rate at three.",
    "correct": false
  },
  "week-20": {
    "prompt": "Return the weighted average of (score, nonnegative weight) rows. Return None when total weight vanishes.",
    "lesson": "A report must state what each unit of weight represents. Giving equal weight to small and large groups estimates the average group instead of the average individual.",
    "hint": "Sum the weights separately. Divide once after accumulating the products.",
    "setup": "def weighted(rows):\n    return ...",
    "project": "Publish a miniature reproducible report with raw counts, aggregation code and a test that splitting a group leaves its overall contribution unchanged.",
    "solution": "def weighted(rows):\n    w=sum(n for _,n in rows)\n    return sum(s*n for s,n in rows)/w if w else None",
    "claim": "Splitting one group into two equal-score groups with the same combined weight preserves the weighted average.",
    "correct": true
  },
  "dsa-01": {
    "prompt": "Count index pairs i < j that sum to target. Preserve multiplicity.",
    "lesson": "Scanning left to right assigns every pair to its right endpoint. Looking up the complement before insertion prevents an item from pairing with itself.",
    "hint": "Keep counts rather than just membership. Add the previous complement frequency.",
    "setup": "def pair_count(xs, target):\n    return ...",
    "project": "Compare the streaming method with a double loop on 100 short lists containing duplicates. Explain the memory tradeoff.",
    "solution": "def pair_count(xs, target):\n    freq={}\n    n=0\n    for x in xs:\n        n+=freq.get(target-x,0)\n        freq[x]=freq.get(x,0)+1\n    return n",
    "claim": "You can always insert a value into the frequency table before looking up its complement without adjusting the count.",
    "correct": false
  },
  "dsa-02": {
    "prompt": "Return every zero-based index whose strictly left and right sums are equal.",
    "lesson": "An inclusive prefix contains the pivot itself. Subtracting both the preceding sum and current item from the total isolates the strict right side.",
    "hint": "Carry one left sum. Test the equality before adding the current item.",
    "setup": "def pivots(xs):\n    return ...",
    "project": "Generalize to a stream with a known total. Explain what you would need to retain if the total were unknown.",
    "solution": "def pivots(xs):\n    total=sum(xs)\n    left=0\n    out=[]\n    for i,x in enumerate(xs):\n        if left==total-left-x: out.append(i)\n        left+=x\n    return out",
    "claim": "The right sum at a pivot excludes both the strict left prefix and the pivot value.",
    "correct": true
  },
  "dsa-03": {
    "prompt": "For sorted xs return the minimum absolute gap between a distinct-index pair sum and target. Return None for fewer than two items.",
    "lesson": "If the sum is too small, pairing the same left endpoint with anything smaller only worsens the gap. This justifies discarding that endpoint.",
    "hint": "Record the current error before moving the lower or upper pointer.",
    "setup": "def closest(xs, target):\n    return ...",
    "project": "Return the actual pair as well. Choose a tie rule and test it against an exhaustive search.",
    "solution": "def closest(xs, target):\n    i,j=0,len(xs)-1\n    best=None\n    while i<j:\n        d=xs[i]+xs[j]-target\n        best=abs(d) if best is None else min(best,abs(d))\n        if d<0: i+=1\n        else: j-=1\n    return best",
    "claim": "If a sorted pair sum is too small, moving the upper pointer inward with the lower index fixed cannot increase the sum.",
    "correct": true
  },
  "dsa-04": {
    "prompt": "Return the longest substring length with at most k distinct characters. Assume k is nonnegative.",
    "lesson": "A set forgets duplicates too early when the left endpoint moves. Counts tell you exactly when a character leaves the window.",
    "hint": "Shrink while the count dictionary has too many keys. Remove zero counts.",
    "setup": "def distinct(text, k):\n    return ...",
    "project": "Return the earliest maximizing substring. Justify linear time by counting advances of both pointers.",
    "solution": "def distinct(text, k):\n    left=best=0\n    counts={}\n    for i,c in enumerate(text):\n        counts[c]=counts.get(c,0)+1\n        while len(counts)>k:\n            x=text[left]\n            left+=1\n            counts[x]-=1\n            if not counts[x]: del counts[x]\n        best=max(best,i-left+1)\n    return best",
    "claim": "Removing one copy of a repeated character always reduces the number of distinct characters in a window.",
    "correct": false
  },
  "dsa-05": {
    "prompt": "Validate matched parentheses and square brackets. Ignore other characters.",
    "lesson": "Nested delimiters close in reverse order. A count alone accepts crossed pairs because it discards ordering.",
    "hint": "Push the expected closer on a stack. Reject an unmatched closer immediately.",
    "setup": "def balanced(text):\n    return ...",
    "project": "Extend the parser to report the first incorrect index. Define a useful diagnostic for unclosed brackets.",
    "solution": "def balanced(text):\n    stack=[]\n    pairs={'(':')','[':']'}\n    for c in text:\n        if c in pairs: stack.append(pairs[c])\n        elif c in ')]' and (not stack or stack.pop()!=c): return False\n    return not stack",
    "claim": "An equal number of opening and closing brackets guarantees valid nesting.",
    "correct": false
  },
  "dsa-06": {
    "prompt": "Return the index of the nearest strictly smaller value to the left of each item. Use -1 if absent.",
    "lesson": "A larger or equal earlier item is dominated by the current item for every future query. Removing it once keeps total stack work linear.",
    "hint": "Pop while the top value is at least the current value. Push indices.",
    "setup": "def previous_smaller(xs):\n    return ...",
    "project": "Use nearest-smaller indices on both sides to find the largest histogram rectangle. Include a height plateau.",
    "solution": "def previous_smaller(xs):\n    stack=[]\n    out=[]\n    for i,x in enumerate(xs):\n        while stack and xs[stack[-1]]>=x: stack.pop()\n        out.append(stack[-1] if stack else -1)\n        stack.append(i)\n    return out",
    "claim": "For a strictly smaller neighbor query, an equal value at the top of the stack must be popped.",
    "correct": true
  },
  "dsa-07": {
    "prompt": "Start at index 0. Each link points to another valid index or None. Return cycle length or zero for an empty or terminating chain.",
    "lesson": "A repeated node marks a closed walk. Subtract its first visit step from the current step to exclude the incoming tail.",
    "hint": "Record each visited index with its step number before following its link.",
    "setup": "def cycle_length(links):\n    return ...",
    "project": "Find the cycle length with constant auxiliary space. Show why a long tail does not affect the length.",
    "solution": "def cycle_length(links):\n    seen={}\n    i=0 if links else None\n    while i is not None and i not in seen:\n        seen[i]=len(seen)\n        i=links[i]\n    return 0 if i is None else len(seen)-seen[i]",
    "claim": "Adding nodes to the tail before a cycle does not change the cycle length.",
    "correct": true
  },
  "dsa-08": {
    "prompt": "Count occurrences of x in a sorted list using logarithmic search.",
    "lesson": "The first index greater than the target ends its equal range. Subtract the first index at least equal to the target. Missing keys make those boundaries coincide.",
    "hint": "Use bisect_left and bisect_right on the same list.",
    "setup": "def occurrences(xs, x):\n    return ...",
    "project": "Implement both bounds without library calls. Trace each half-open interval for a list of identical values.",
    "solution": "def occurrences(xs, x):\n    from bisect import bisect_left, bisect_right\n    return bisect_right(xs,x)-bisect_left(xs,x)",
    "claim": "A missing target must have distinct lower and upper insertion boundaries.",
    "correct": false
  },
  "dsa-09": {
    "prompt": "Machines produce one unit every t days for each positive t in nonempty times. Return the earliest integer day reaching goal.",
    "lesson": "Completed units increase monotonically with the day. The fastest machine alone gives a feasible upper bound.",
    "hint": "Sum each floor division at the midpoint. Keep the feasible midpoint as a candidate.",
    "setup": "def first_day(times, goal):\n    return ...",
    "project": "Add delayed machine start times. Prove feasibility remains monotone and derive a new upper bound.",
    "solution": "def first_day(times, goal):\n    lo,hi=0,min(times)*goal\n    while lo<hi:\n        mid=(lo+hi)//2\n        if sum(mid//t for t in times)>=goal: hi=mid\n        else: lo=mid+1\n    return lo",
    "claim": "If production is feasible by day d, it is still feasible by day d+1 under the stated model.",
    "correct": true
  },
  "dsa-10": {
    "prompt": "A tree maps nodes to child lists. Return the maximum number of nodes at any one depth. None means empty.",
    "lesson": "A breadth-first frontier represents a single depth only at a level boundary. Measuring a partially updated queue can mix two levels.",
    "hint": "Build the whole next frontier separately with a nested comprehension.",
    "setup": "def width(tree, root):\n    return ...",
    "project": "Return the shallowest level of maximum width. Construct a tree whose temporary queue size is larger than its true width.",
    "solution": "def width(tree, root):\n    level=[] if root is None else [root]\n    best=0\n    while level:\n        best=max(best,len(level))\n        level=[v for u in level for v in tree.get(u,[])]\n    return best",
    "claim": "The largest queue size during a partially processed level is always the tree width.",
    "correct": false
  },
  "dsa-11": {
    "prompt": "Sum BST keys in the inclusive range. Nodes are (key, left, right) or None. Keys are unique.",
    "lesson": "Subtrees inherit bounds from the root. When a key is too small, every left descendant is also too small, so that branch can be skipped.",
    "hint": "Recurse left only above lo and right only below hi.",
    "setup": "def range_sum(tree, lo, hi):\n    return ...",
    "project": "Implement an iterative traversal that survives a deeply skewed tree. Compare visited node counts with a complete scan.",
    "solution": "def range_sum(tree, lo, hi):\n    if tree is None: return 0\n    x,l,r=tree\n    return (x if lo<=x<=hi else 0)+(range_sum(l,lo,hi) if x>lo else 0)+(range_sum(r,lo,hi) if x<hi else 0)",
    "claim": "A BST subtree strictly below the lower bound contributes nothing to the range sum.",
    "correct": true
  },
  "dsa-12": {
    "prompt": "Merging two runs costs their combined size. Return the minimum total cost to reduce all runs to one.",
    "lesson": "A run merged early contributes its size again in later merges. Putting the smallest runs deepest minimizes repeated cost.",
    "hint": "Pop the two smallest values from a min heap, then push their sum back.",
    "setup": "def merge_cost(sizes):\n    return ...",
    "project": "Compare optimal and arrival-order merging on highly unequal file sizes. Count total bytes rewritten.",
    "solution": "def merge_cost(sizes):\n    import heapq as h\n    q=list(sizes)\n    h.heapify(q)\n    cost=0\n    while len(q)>1:\n        x=h.heappop(q)+h.heappop(q)\n        cost+=x\n        h.heappush(q,x)\n    return cost",
    "claim": "For unequal file sizes, merging the two largest first always minimizes the total merge cost.",
    "correct": false
  },
  "dsa-13": {
    "prompt": "Return the total length of a union of half-open intervals, counting overlaps once.",
    "lesson": "Sorting by start time makes the covered right endpoint sufficient. A contained interval must never shrink this endpoint.",
    "hint": "Add only the part after the larger of the start and the old endpoint.",
    "setup": "def covered(spans):\n    return ...",
    "project": "Compute the uncovered time inside a shift after clipping meetings to the shift boundaries.",
    "solution": "def covered(spans):\n    end=float('-inf')\n    total=0\n    for a,b in sorted(spans):\n        total+=max(0,b-max(end,a))\n        end=max(end,b)\n    return total",
    "claim": "A fully contained interval can shorten the right endpoint of the current covered union.",
    "correct": false
  },
  "dsa-14": {
    "prompt": "Find the minimum number of points hitting every closed interval. Return the count.",
    "lesson": "Placing a point at the first finishing endpoint leaves the most room to hit later intervals. A shared endpoint hits both closed intervals.",
    "hint": "Sort by end. Add a point only when the next start exceeds the last point.",
    "setup": "def stabs(spans):\n    return ...",
    "project": "Return the inspection times as well. Show why sorting by earliest start can give a worse answer.",
    "solution": "def stabs(spans):\n    p=float('-inf')\n    n=0\n    for a,b in sorted(spans,key=lambda t:t[1]):\n        if a>p: p,n=b,n+1\n    return n",
    "claim": "One point at 3 hits both closed intervals [1,3] and [3,5].",
    "correct": true
  },
  "dsa-15": {
    "prompt": "Return the number of reachable nodes including start in a directed adjacency list. Missing keys are sinks.",
    "lesson": "Different paths can reach the same vertex. Marking a vertex when it enters the frontier bounds duplicate work and breaks cycles.",
    "hint": "Start with a singleton seen set and add unseen neighbors to a stack.",
    "setup": "def reachable(graph, start):\n    return ...",
    "project": "Simulate an outage in a dependency graph. Report affected services by distance from the failed node.",
    "solution": "def reachable(graph, start):\n    seen={start}\n    q=[start]\n    while q:\n        for v in graph.get(q.pop(),[]):\n            if v not in seen: seen.add(v); q.append(v)\n    return len(seen)",
    "claim": "Marking a vertex when enqueuing it prevents a second predecessor from enqueuing it again.",
    "correct": true
  },
  "dsa-16": {
    "prompt": "For directed edges (u,v) among vertices 0 through n−1 return all zero-indegree vertices in increasing order.",
    "lesson": "A source has no prerequisites. A nonempty graph with no sources must contain a cycle, but one source alone cannot certify acyclicity.",
    "hint": "Collect all destinations, then filter the entire vertex range.",
    "setup": "def sources(n, edges):\n    return ...",
    "project": "Schedule prerequisite layers in parallel. Identify unscheduled vertices and distinguish cycles from nodes downstream of cycles.",
    "solution": "def sources(n, edges):\n    incoming={v for u,v in edges}\n    return [i for i in range(n) if i not in incoming]",
    "claim": "One vertex with no incoming edges proves the entire directed graph is acyclic.",
    "correct": false
  },
  "dsa-17": {
    "prompt": "Count ordered ways to climb n steps using strides of 1 or 2. Include one empty walk.",
    "lesson": "Partition paths by their last stride. These cases are disjoint, so their counts add. Only the two preceding states are needed.",
    "hint": "Initialize the counts for zero and one to 1. Update both values together.",
    "setup": "def stairs(n):\n    return ...",
    "project": "Forbid selected landing steps. Explain how a blocked step changes the recurrence and test consecutive blocked steps.",
    "solution": "def stairs(n):\n    a,b=1,1\n    for _ in range(n): a,b=b,a+b\n    return a",
    "claim": "The empty walk is needed as a base case when counting ways to land exactly on a step.",
    "correct": true
  },
  "dsa-18": {
    "prompt": "Return the minimum number of positive coins needed for target with unlimited reuse. Return None if unreachable.",
    "lesson": "Unbounded reuse allows a transition from a state already updated with the same coin. For a single-use item that transition would be invalid.",
    "hint": "Build amounts upward from zero. Use infinity internally for unreachable totals.",
    "setup": "def fewest(coins, target):\n    return ...",
    "project": "Recover one minimum combination. Exhibit a denomination set where largest-first selection fails.",
    "solution": "def fewest(coins, target):\n    dp=[0]+[float('inf')]*target\n    for i in range(1,target+1):\n        for c in coins:\n            if c<=i: dp[i]=min(dp[i],1+dp[i-c])\n    return dp[target] if dp[target]<=target else None",
    "claim": "The same upward update order always enforces the rule that each item can be used at most once.",
    "correct": false
  },
  "dsa-19": {
    "prompt": "Count nonempty palindromic substrings by position, including repeated text.",
    "lesson": "Each palindrome has one center, either a character or a gap. Expanding around both kinds enumerates repeated occurrences exactly once.",
    "hint": "Start each expansion with right equal to left or left plus one. Stop on mismatch.",
    "setup": "def count_pal(s):\n    return ...",
    "project": "Compare counting positions with counting unique strings. Derive a worst-case input for center expansion.",
    "solution": "def count_pal(s):\n    n=0\n    for i in range(len(s)):\n        for j in (i,i+1):\n            l,r=i,j\n            while l>=0 and r<len(s) and s[l]==s[r]:\n                n+=1\n                l-=1\n                r+=1\n    return n",
    "claim": "Expanding around characters alone finds every even-length palindrome.",
    "correct": false
  },
  "dsa-20": {
    "prompt": "Find the longest nondecreasing subsequence length, allowing equal neighbors.",
    "lesson": "For each length the smallest tail leaves the most future choices. An equal value may extend the sequence, so replace the first strictly larger tail.",
    "hint": "Use bisect_right on the current tails.",
    "setup": "def nondecreasing(xs):\n    return ...",
    "project": "Reconstruct a valid subsequence with predecessor indices. Give an input where the final tail array itself is invalid.",
    "solution": "def nondecreasing(xs):\n    from bisect import bisect_right\n    tails=[]\n    for x in xs:\n        i=bisect_right(tails,x)\n        if i==len(tails): tails.append(x)\n        else: tails[i]=x\n    return len(tails)",
    "claim": "Equal values can extend a nondecreasing subsequence.",
    "correct": true
  },
  "lab-broadcasting": {
    "prompt": "Multiply each matrix column by its corresponding factor. Return None if any row width differs.",
    "lesson": "Broadcasting pairs dimensions from the right. A vector scales columns of a matrix. Scaling rows requires a column-shaped vector.",
    "hint": "Validate all widths before using zip, which would otherwise silently truncate.",
    "setup": "def scale(rows, factors):\n    return ...",
    "project": "Compare row and column scaling on a square matrix where both shapes work. Demonstrate the silent axis mistake with NumPy.",
    "solution": "def scale(rows, factors):\n    if any(len(r)!=len(factors) for r in rows): return None\n    return [[x*f for x,f in zip(r,factors)] for r in rows]",
    "claim": "A one-dimensional vector always scales the rows of a square NumPy matrix when multiplied elementwise.",
    "correct": false
  },
  "lab-linear-algebra": {
    "prompt": "Return the component of a perpendicular to nonzero b. Use None for a zero direction.",
    "lesson": "Removing a projection leaves a vector whose dot product with the direction vanishes. Scaling the direction by a nonzero constant cannot change the residual.",
    "hint": "Subtract b multiplied by the dot product divided by the squared norm of b.",
    "setup": "def orthogonal(a, b):\n    return ...",
    "project": "Construct an orthogonal basis from two independent vectors. Detect a nearly dependent input with a tolerance.",
    "solution": "def orthogonal(a, b):\n    d=sum(v*v for v in b)\n    if not d: return None\n    k=sum(x*y for x,y in zip(a,b))/d\n    return [x-k*y for x,y in zip(a,b)]",
    "claim": "Multiplying a projection direction by −2 leaves the orthogonal residual unchanged.",
    "correct": true
  },
  "lab-calculus": {
    "prompt": "Use samples at x, x+h and x−h to return the forward and centered derivative estimates as a pair. Assume h > 0.",
    "lesson": "Symmetric differences cancel the leading even-order term. Making the step too small can instead amplify rounding errors in the subtraction.",
    "hint": "The forward interval has width h and the symmetric interval has width 2h.",
    "setup": "def slope(fx, plus, minus, h):\n    return ...",
    "project": "Measure both errors for the sine function as h drops from 1 to 1e-14. Locate the most accurate step.",
    "solution": "def slope(fx, plus, minus, h):\n    return (plus-fx)/h,(plus-minus)/(2*h)",
    "claim": "The smallest representable positive finite-difference step always gives the most accurate slope.",
    "correct": false
  },
  "lab-probability-statistics": {
    "prompt": "Return unbiased sample variance for independent observations, or None for fewer than two observations.",
    "lesson": "Estimating the mean forces the centered deviations to sum to zero. This removes one degree of freedom, so the variance divisor is one less than the sample size.",
    "hint": "Compute the sample mean before accumulating squared deviations.",
    "setup": "def sample_var(values):\n    return ...",
    "project": "Draw many samples of size four. Compare both variance divisors with the population variance using a fixed seed.",
    "solution": "def sample_var(values):\n    n=len(values)\n    if n<2: return None\n    m=sum(values)/n\n    return sum((x-m)**2 for x in values)/(n-1)",
    "claim": "Once a sample mean is fitted, the centered deviations must sum to zero.",
    "correct": true
  },
  "lab-dev-setup-tooling": {
    "prompt": "Return sorted name==version strings from a dictionary, excluding entries with missing or empty versions.",
    "lesson": "A package name can resolve to different builds as the index changes. Pinning direct versions helps repeat an environment, while transitive versions and platform details still matter.",
    "hint": "Sort package names first and filter empty version strings.",
    "setup": "def pins(packages):\n    return ...",
    "project": "Compare two environment manifests and report missing, extra and changed packages separately. Include the interpreter version.",
    "solution": "def pins(packages):\n    return [f'{k}=={packages[k]}' for k in sorted(packages) if packages[k]]",
    "claim": "Recording only direct package versions guarantees identical transitive versions on every platform.",
    "correct": false
  },
  "lab-git": {
    "prompt": "Apply a dictionary of file edits to a copy of the index. None means deletion. Missing deletions are harmless.",
    "lesson": "Staging captures content at the moment it is added. A later working-tree edit has no effect on that indexed snapshot until staged again.",
    "hint": "Copy the dictionary first. For deletions use pop with a default.",
    "setup": "def staged(index, changes):\n    return ...",
    "project": "Simulate staging two files, editing one again and committing. Show the index, working tree and commit as three snapshots.",
    "solution": "def staged(index, changes):\n    out=index.copy()\n    for path,value in changes.items():\n        if value is None: out.pop(path,None)\n        else: out[path]=value\n    return out",
    "claim": "Editing a tracked file after staging can make its working copy differ from its indexed version.",
    "correct": true
  },
  "lab-from-scratch": {
    "prompt": "Take one full-batch gradient step on mean squared error for (x,y) rows. Return (new slope, new intercept), unchanged for empty input.",
    "lesson": "The intercept shifts every fitted value equally. Its gradient averages signed residuals. The slope gradient weights those residuals by x, making the choice of feature units important.",
    "hint": "Freeze the old parameters while computing both sums. Multiply each sum by twice the learning rate divided by batch size.",
    "setup": "def step(rows, w, b, rate):\n    return ...",
    "project": "Fit rent against area on a small training split. Compare held-out MAE with a constant median. Report how rescaling area changes the stable learning rate.",
    "solution": "def step(rows, w, b, rate):\n    if not rows: return w,b\n    r=[(x,w*x+b-y) for x,y in rows]\n    k=2*rate/len(rows)\n    return w-k*sum(x*e for x,e in r),b-k*sum(e for _,e in r)",
    "claim": "A row with x equal to zero can never affect the gradient of the intercept.",
    "correct": false
  },
  "lab-trees": {
    "prompt": "Compute Gini impurity for any list of class labels, returning 0 for an empty node.",
    "lesson": "Impurity is the chance that two independent draws with replacement have different classes. It vanishes for a pure leaf and rises when class mass spreads out.",
    "hint": "Subtract the sum of squared class frequencies from one.",
    "setup": "def gini(labels):\n    return ...",
    "project": "Enumerate all midpoint thresholds for a single feature. Compare weighted child impurities and reject empty leaves.",
    "solution": "def gini(labels):\n    from collections import Counter\n    return 1-sum((n/len(labels))**2 for n in Counter(labels).values()) if labels else 0",
    "claim": "A pure node has zero probability of disagreement between two independent label draws.",
    "correct": true
  },
  "lab-theory-metrics": {
    "prompt": "Return (TP, FP, FN, TN) for equal-length binary labels and scores. Include scores equal to threshold.",
    "lesson": "Lowering a threshold adds positives. Recall cannot decrease on a fixed labeled dataset, while precision may move in either direction.",
    "hint": "Pair each truth value with a Boolean decision and count the four combinations.",
    "setup": "def counts(truth, scores, threshold):\n    return ...",
    "project": "Sweep all unique validation scores. Choose the highest recall subject to precision of at least 0.8 and handle an infeasible constraint.",
    "solution": "def counts(truth, scores, threshold):\n    pairs=list(zip(truth,[s>=threshold for s in scores]))\n    return tuple(pairs.count(p) for p in [(1,True),(0,True),(1,False),(0,False)])",
    "claim": "On a fixed binary dataset with positives, lowering a threshold cannot decrease recall.",
    "correct": true
  },
  "lab-pipeline-mastery": {
    "prompt": "Transform test using training mean and population standard deviation. Use scale 1 for constant training data. Return None if training is empty.",
    "lesson": "Validation rows represent future inputs. Including their distribution in the fitted scale leaks information even if labels stay hidden.",
    "hint": "Estimate both statistics on train alone. Apply the same offset to every test row.",
    "setup": "def standardize(train, test):\n    return ...",
    "project": "Insert an extreme held-out point. Demonstrate that it cannot change the transformed values of previously seen rows.",
    "solution": "def standardize(train, test):\n    if not train: return None\n    m=sum(train)/len(train)\n    s=(sum((x-m)**2 for x in train)/len(train))**0.5\n    return [(x-m)/(s or 1) for x in test]",
    "claim": "Including validation features in a fitted scaler is harmless whenever their labels are hidden.",
    "correct": false
  },
  "lab-week-4-5-fundamentals": {
    "prompt": "Return a list of ReLU input gradients using derivative zero at the origin. Inputs have equal length.",
    "lesson": "A positive preactivation passes through the upstream gradient, even if the gradient itself is negative. The gate depends on the forward value.",
    "hint": "Zip the two vectors. Mask the upstream vector using z > 0.",
    "setup": "def backward(z, upstream):\n    return ...",
    "project": "Compare gradient flow in ReLU and leaky ReLU on a batch of negative preactivations. Explain the behavior at zero.",
    "solution": "def backward(z, upstream):\n    return [g if x>0 else 0 for x,g in zip(z,upstream)]",
    "claim": "ReLU always blocks negative upstream gradients regardless of the forward activation.",
    "correct": false
  },
  "lab-training-loop": {
    "prompt": "Combine (mean gradient, example count) batches into one per-example mean. Return None if total count is zero.",
    "lesson": "A short final minibatch should carry proportionally less weight. Averaging the batch means equally changes the effective objective.",
    "hint": "Recover each batch sum first, then divide by the total number of examples.",
    "setup": "def accumulate(batches):\n    return ...",
    "project": "Compare the weight update from a full PyTorch batch with uneven microbatches. Freeze randomness and compare gradients before stepping.",
    "solution": "def accumulate(batches):\n    n=sum(k for g,k in batches)\n    return sum(g*k for g,k in batches)/n if n else None",
    "claim": "A minibatch with one example and a minibatch with nine examples should have equal weight in the per-example mean.",
    "correct": false
  },
  "lab-week-6-7-pytorch-cnns": {
    "prompt": "Return the count of valid window starts after symmetric padding, with positive stride and unit dilation.",
    "lesson": "The final legal start leaves exactly enough positions for the kernel. A partial window is discarded. Padding extends both sides.",
    "hint": "Subtract kernel width from padded width, use floor division by stride, then include start zero.",
    "setup": "def out_width(n, kernel, stride, pad):\n    return ...",
    "project": "Trace a two-layer image model from input to flattening. Verify each spatial dimension against a real forward pass.",
    "solution": "def out_width(n, kernel, stride, pad):\n    return max(0,1+(n+2*pad-kernel)//stride)",
    "claim": "A filter that exactly fits the padded input has one valid starting position.",
    "correct": true
  },
  "lab-week-9-11-sequences-transformers": {
    "prompt": "Return stable softmax probabilities for only the first visible logits. Return [] when none are visible.",
    "lesson": "Normalization couples every allowed score. Including a hidden maximum in the numerical shift can make all allowed exponentials underflow.",
    "hint": "Slice first, then subtract the largest allowed score before exponentiation.",
    "setup": "def weights(logits, visible):\n    return ...",
    "project": "Build a triangular attention matrix. Verify each row sums to one and future tokens have exactly zero mass.",
    "solution": "def weights(logits, visible):\n    from math import exp\n    xs=logits[:visible]\n    if not xs: return []\n    m=max(xs)\n    e=[exp(x-m) for x in xs]\n    s=sum(e)\n    return [x/s for x in e]",
    "claim": "Including a huge masked logit in the maximum can cause numerical underflow for all visible scores.",
    "correct": true
  },
  "lab-recurrence": {
    "prompt": "Compute how much of a unit initial state survives steps updates of a scalar linear recurrence with zero input.",
    "lesson": "Backpropagating through repeated linear updates multiplies the same local derivative. Magnitudes below one decay, while negative factors alternate sign.",
    "hint": "Start at one. Multiply by the factor once per step.",
    "setup": "def memory(factor, steps):\n    return ...",
    "project": "Compare gradient magnitudes after 50 steps for coefficients 0.9, 1 and 1.1. Explain which regimes need intervention.",
    "solution": "def memory(factor, steps):\n    return factor**steps",
    "claim": "A negative recurrence coefficient always causes the state magnitude to grow.",
    "correct": false
  },
  "lab-transformer": {
    "prompt": "Normalize one token across its features with population variance and positive eps inside the square root.",
    "lesson": "Feature normalization is local to one token. Mixing neighboring tokens into the statistics would make a causal representation depend on its future.",
    "hint": "Center first, average squared deviations, and add eps before taking the square root.",
    "setup": "def norm(row, eps):\n    return ...",
    "project": "Compare normalization before and after a residual connection. Show which path preserves an exact identity when the sublayer returns zero.",
    "solution": "def norm(row, eps):\n    if not row: return []\n    m=sum(row)/len(row)\n    v=sum((x-m)**2 for x in row)/len(row)\n    return [(x-m)/(v+eps)**0.5 for x in row]",
    "claim": "Normalizing each token across its own features leaves it independent of other tokens during normalization.",
    "correct": true
  },
  "lab-week-8-13-modern-dl": {
    "prompt": "Return a vector of unit Euclidean length. Return None for a zero vector.",
    "lesson": "Dot products mix direction and magnitude. Unit scaling isolates orientation, which can change nearest-neighbor rankings.",
    "hint": "Compute the square root of the squared-coordinate sum. Guard zero before dividing.",
    "setup": "def unit(vector):\n    return ...",
    "project": "Construct a search query and two candidates whose ordering reverses after unit scaling. Describe when magnitude is informative.",
    "solution": "def unit(vector):\n    n=sum(x*x for x in vector)**0.5\n    return [x/n for x in vector] if n else None",
    "claim": "Multiplying one candidate vector by a positive constant always changes its cosine similarity.",
    "correct": false
  },
  "lab-week-6-8-regularization": {
    "prompt": "Take a gradient step on the penalty alone, equal to one half times penalty times squared weight. Return the updated weight.",
    "lesson": "The derivative of the quadratic penalty is proportional to the weight. With a small positive step this shrinks positive and negative values toward zero.",
    "hint": "Subtract rate times penalty times w from w.",
    "setup": "def decay(w, rate, penalty):\n    return ...",
    "project": "Trace 20 updates with and without a penalty under the same data gradient. Compare validation loss and weight magnitude.",
    "solution": "def decay(w, rate, penalty):\n    return w*(1-rate*penalty)",
    "claim": "A small positive quadratic penalty step moves a negative weight toward zero.",
    "correct": true
  },
  "lab-sql": {
    "prompt": "Return the dense descending rank of each score in input order. Equal scores share a rank with no gaps.",
    "lesson": "Dense rank counts distinct larger values plus one. Row number instead distinguishes individual rows, which requires a deterministic tie breaker.",
    "hint": "Map distinct scores sorted from largest to smallest to ranks starting at one.",
    "setup": "def ranks(scores):\n    return ...",
    "project": "Reproduce the ranks with SQLite DENSE_RANK over a department partition. Restore input order and compare with RANK.",
    "solution": "def ranks(scores):\n    rank={x:i for i,x in enumerate(sorted(set(scores),reverse=True),1)}\n    return [rank[x] for x in scores]",
    "claim": "Three tied leaders must have three different dense ranks.",
    "correct": false
  },
  "lab-pipelines-orchestration": {
    "prompt": "Return missing integer day partitions in an inclusive date range, sorted ascending.",
    "lesson": "A successful latest run can hide earlier gaps. Compare observed keys with an expected calendar before declaring a backfill complete.",
    "hint": "Build a set of existing keys. Iterate through end plus one.",
    "setup": "def missing(days, start, end):\n    return ...",
    "project": "Simulate two interrupted backfills and replay only missing partitions. Verify that complete days remain unchanged.",
    "solution": "def missing(days, start, end):\n    seen=set(days)\n    return [d for d in range(start,end+1) if d not in seen]",
    "claim": "A successful latest partition proves all earlier partitions are present.",
    "correct": false
  },
  "lab-spark": {
    "prompt": "Return maximum partition size divided by average size, or None when total load is zero.",
    "lesson": "A single large partition can dominate a stage even with modest total volume. Include idle partitions in the average to capture lost parallelism.",
    "hint": "Multiply the largest partition by the number of partitions and divide by total load.",
    "setup": "def imbalance(loads):\n    return ...",
    "project": "Simulate salting a frequent key. Compare the worst partition and total records before and after partial aggregation.",
    "solution": "def imbalance(loads):\n    return max(loads)*len(loads)/sum(loads) if sum(loads) else None",
    "claim": "Three empty partitions and one busy partition give a maximum-to-mean load ratio of four.",
    "correct": true
  },
  "lab-docker-serving": {
    "prompt": "Return a list of inference batch sizes for n requests and positive maximum size.",
    "lesson": "Batching amortizes model overhead across requests. A system that waits for full batches still needs a deadline for the final partial batch.",
    "hint": "Use divmod and include the remainder only if positive.",
    "setup": "def batches(n, size):\n    return ...",
    "project": "Compare single-item and batched inference on fixed inputs. Preserve response order and measure tail latency.",
    "solution": "def batches(n, size):\n    q,r=divmod(n,size)\n    return [size]*q+([r] if r else [])",
    "claim": "Waiting only for a full batch can leave the final request waiting indefinitely.",
    "correct": true
  },
  "lab-mlops-cloud": {
    "prompt": "For two normalized histograms with matching bins, return total variation distance.",
    "lesson": "A mass increase in one bin must be balanced by decreases elsewhere. Halving the sum of absolute changes prevents counting displaced probability twice.",
    "hint": "Zip matching bins, sum absolute differences and divide by two.",
    "setup": "def drift(base, live):\n    return ...",
    "project": "Compare two windows with equal feature drift but different target quality. Explain why drift alone cannot prove model degradation.",
    "solution": "def drift(base, live):\n    return sum(abs(x-y) for x,y in zip(base,live))/2",
    "claim": "Any change in a feature histogram proves that model accuracy has decreased.",
    "correct": false
  },
  "lab-power-design": {
    "prompt": "Return effective sample size for equal clusters with design effect one plus (size minus one) times intracluster correlation rho.",
    "lesson": "People in the same cluster can supply overlapping information. With perfect correlation each cluster contributes only one independent observation.",
    "hint": "Divide total observations by the design effect. Keep fractional effective counts.",
    "setup": "def effective(n, size, rho):\n    return ...",
    "project": "Compare randomizing 50 shops with randomizing their customers. State how spillover changes your choice of assignment unit.",
    "solution": "def effective(n, size, rho):\n    return n/(1+(size-1)*rho)",
    "claim": "Perfect within-cluster correlation reduces the effective count to the number of equal-sized clusters.",
    "correct": true
  },
  "lab-analysis-traps": {
    "prompt": "Return total successes divided by total attempts from (successes, attempts) pairs. Return None for no attempts.",
    "lesson": "The pooled rate weights strata by observed traffic. A shift toward a harder segment can reduce the aggregate even when each segment improves.",
    "hint": "Sum the two columns separately before division.",
    "setup": "def pooled(groups):\n    return ...",
    "project": "Construct a two-segment reversal and show how using fixed traffic weights changes the conclusion.",
    "solution": "def pooled(groups):\n    n=sum(b for a,b in groups)\n    return sum(a for a,b in groups)/n if n else None",
    "claim": "The aggregate conversion rate must improve whenever each segment improves, even if traffic shares change.",
    "correct": false
  },
  "lab-causal": {
    "prompt": "Return the observed difference in means, treated minus control, from (treated, outcome) observations. Return None if either group is absent.",
    "lesson": "Observed groups can differ before treatment. Their raw difference combines the effect with selection and needs assumptions before a causal interpretation.",
    "hint": "Separate outcomes by the Boolean flag. Compute each mean using its own group size.",
    "setup": "def contrast(rows):\n    return ...",
    "project": "Simulate selection into treatment based on prior performance. Compare the raw contrast with the known simulated effect.",
    "solution": "def contrast(rows):\n    t=[y for a,y in rows if a]\n    c=[y for a,y in rows if not a]\n    return sum(t)/len(t)-sum(c)/len(c) if t and c else None",
    "claim": "Having observations in both groups is sufficient to interpret the difference in means as causal.",
    "correct": false
  },
  "lab-forecasting": {
    "prompt": "Return signed forecast errors, actual minus value lag steps earlier. Assume a positive lag.",
    "lesson": "A forecast residual is only meaningful when the prediction used information available at its origin. The earliest lag positions have no eligible baseline.",
    "hint": "Pair the suffix starting at lag with the original sequence.",
    "setup": "def lag_errors(values, lag):\n    return ...",
    "project": "Backtest lags one and seven on identical evaluation dates. Report both MAE and signed bias by weekday.",
    "solution": "def lag_errors(values, lag):\n    return [x-y for x,y in zip(values[lag:],values)]",
    "claim": "A lag-seven baseline needs earlier observations before it can score the first evaluation date.",
    "correct": true
  },
  "lab-recommender-systems": {
    "prompt": "Return the fraction of unique catalog items appearing in any recommendation list. Ignore unknown items. Return None for an empty catalog.",
    "lesson": "Relevance and catalog exposure measure different outcomes. A popular-item baseline can score well on relevance while showing the same few items to everyone.",
    "hint": "Flatten the lists into a set and intersect it with the unique catalog.",
    "setup": "def coverage(lists, catalog):\n    return ...",
    "project": "Compare a popularity list and a personalized list on coverage and reciprocal rank. State the cost of improving diversity.",
    "solution": "def coverage(lists, catalog):\n    all_items=set(catalog)\n    shown={x for row in lists for x in row}\n    return len(shown & all_items)/len(all_items) if all_items else None",
    "claim": "Recommending the same item to ten more people always increases catalog coverage.",
    "correct": false
  },
  "lab-ml-system-design": {
    "prompt": "Return queued requests after each interval, starting empty with constant per-interval service capacity.",
    "lesson": "Unused service capacity expires. A traffic spike can create a queue even when average demand is below the available capacity.",
    "hint": "Add arrivals to the previous queue, subtract service, and floor at zero.",
    "setup": "def backlog(arrivals, capacity):\n    return ...",
    "project": "Replay a burst with a replica warm-up delay. Find when the queue drains and estimate the extra capacity required.",
    "solution": "def backlog(arrivals, capacity):\n    q=0\n    out=[]\n    for n in arrivals:\n        q=max(0,q+n-capacity)\n        out.append(q)\n    return out",
    "claim": "An average arrival rate below service capacity rules out a temporary backlog.",
    "correct": false
  },
  "lab-whiteboard-derivations": {
    "prompt": "For y = Wx return the gradient of W as rows, given the input vector x and the output gradient delta.",
    "lesson": "Each weight connects one input to one output. Its contribution is the upstream derivative for that output multiplied by its input coordinate.",
    "hint": "Use one outer iteration per output and one inner iteration per input.",
    "setup": "def outer(x, delta):\n    return ...",
    "project": "Verify the orientation numerically with a rectangular weight matrix. Explain how to sum gradients over a batch.",
    "solution": "def outer(x, delta):\n    return [[d*v for v in x] for d in delta]",
    "claim": "A weight gradient for two outputs and three input features has two rows and three columns under the stated convention.",
    "correct": true
  },
  "lab-behavioral-process": {
    "prompt": "Return hours saved per period given seconds per task before and after, and number of tasks per period.",
    "lesson": "An impressive percentage can hide a tiny baseline. Converting time savings to a common unit ties the improvement to actual use and exposes assumptions about volume.",
    "hint": "Multiply the per-task difference by volume before converting seconds to hours.",
    "setup": "def impact(before, after, volume):\n    return ...",
    "project": "Write a project story with a measured baseline, a personal decision and a limitation. Recalculate impact at half the assumed volume.",
    "solution": "def impact(before, after, volume):\n    return (before-after)*volume/3600",
    "claim": "A large percentage speedup on a rare task can save fewer total hours than a small speedup on a frequent task.",
    "correct": true
  }
};
