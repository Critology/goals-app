// Stable identifiers keep scheduling history independent of question wording.
// [id, week, topic, question, answer, two quiz distractors, explanation]
const studyCards = [
  ["product",4,"Linear algebra","A is 2 × 3 and B is 3 × 4. What shape is A @ B?","2 × 4","3 × 3","4 × 2","The inner dimensions must match. Each of the two rows of A pairs with each of the four columns of B."],
  ["transpose",4,"Linear algebra","Which operation swaps the rows and columns of a matrix?","Transpose","Inverse","Trace","The entry at (i, j) moves to (j, i). For a NumPy matrix, use A.T."],
  ["dot",4,"Linear algebra","What is the dot product of (2, 1) and (3, −2)?","4","8","−4","Multiply matching entries and add them. $2\\cdot3 + 1\\cdot(-2) = 4$."],
  ["grad",4,"Calculus","For $f(x,y)=x^2+3y$, what is the gradient at (2, 1)?","(4, 3)","(2, 3)","(4, 1)","The partial derivatives give $\\nabla f=(2x,3)$. Substitute x = 2."],
  ["yield",1,"Python","Which keyword pauses a Python generator and gives a value to its caller?","yield","return","break","The next call resumes the generator after the yield expression."],
  ["git",1,"Git","Which command shows changes staged for the next commit?","git diff --staged","git diff","git log","The staged diff compares the index with the last commit."],
  ["list",1,"Python","What does this comprehension return?\n`[i**2 for i in range(4) if i % 2]`","[1, 9]","[0, 4]","[1, 4, 9]","The condition keeps odd integers 1 and 3. Squaring them gives 1 and 9."],
  ["rank",4,"Linear algebra","What is the rank of a matrix with two identical nonzero rows and no other rows?","1","0","2","Only one row is linearly independent."],
  ["variance",2,"Statistics","If X has variance 4, what is the variance of 3X?","36","12","7","Variance scales by the square of the multiplier."],
  ["lookup",1,"Data structures","With good hashing, what is the average lookup time for a Python dictionary?","O(1)","O(n)","O(n log n)","A hash usually identifies the relevant slot in constant time."],
  ["bfs",10,"Algorithms","Which structure holds the frontier in breadth-first search?","FIFO queue","LIFO stack","Sorted array","Visiting nodes in arrival order explores the graph one layer at a time."],
  ["leak",6,"Model evaluation","Which split should you use to fit a scaler before evaluating on a held-out test set?","Training only","Test only","Training and test together","Statistics from the test set would leak information into the training process."],
  ["relu",4,"Neural networks","What is ReLU(−3)?","0","−3","3","ReLU returns the larger of zero and its input."],
  ["cnn",7,"Computer vision","What does a 1 × 1 convolution mix at a single pixel?","Input channels","Adjacent rows","Neighboring pixels","A pointwise filter combines channel values at the same spatial location."],
  ["attention",10,"Transformers","Which vectors are averaged using attention weights?","Values","Queries","Keys","Queries and keys determine the weights applied to values."],
  ["rag",13,"Language models","In a basic RAG pipeline, what does the retriever supply?","Relevant documents","Updated model weights","A new tokenizer","The generator uses the retrieved passages as context."],
  ["dropout",6,"Deep learning","How does ordinary dropout behave during evaluation?","It passes inputs through","It drops every input","It doubles each input","With inverted dropout, scaling occurs during training."],
  ["sql",19,"SQL","Which clause filters groups after aggregation?","HAVING","WHERE","ORDER BY","WHERE filters input rows before grouping."],
  ["etl",14,"Pipelines","What makes a daily load idempotent for unchanged data?","Reruns leave the same result","Reruns append duplicates","It runs only on Mondays","Replacing a date partition is one way to make reruns repeatable."],
  ["spark",14,"Spark","Which operation triggers computation of a lazy Spark DataFrame?","count()","filter()","select()","Counting rows requires a result. The other operations build a query plan."],
  ["ab",9,"Experiments","What is a false positive in a hypothesis test?","Rejecting a true null","Keeping a true null","Keeping a false null","This is a Type I error."],
  ["drift",15,"Monitoring","What is a shift in the distribution of input features called?","Covariate shift","Early stopping","Weight decay","Compare current feature distributions with a reference period."],
  ["baseline",4,"Capstone","What does a baseline give you?","A reference performance","A guarantee of accuracy","An unbiased test set","Use the same evaluation protocol for the baseline and candidate model."],
  ["precision",8,"Evaluation","A model flags 20 items and 15 are relevant. What is its precision?","75%","25%","15%","Precision divides true positives by all predicted positives."],
  ["forecast",10,"Forecasting","Which validation strategy respects time order?","Rolling origin","Random shuffle","Random stratification","Fit on the past and evaluate on a later period."],
  ["median",18,"Interviews","Which statistic is less sensitive to a single extreme value?","Median","Mean","Range","The median depends on rank, so moving the largest observation further away often leaves it unchanged."],
  ["recall",8,"Interviews","A classifier finds 18 of 20 actual positives. What is recall?","90%","10%","18%","Recall divides true positives by all actual positives."],
  ["complexity",8,"Interviews","How many comparisons does binary search need in the worst case, asymptotically?","O(log n)","O(n)","O(1)","Each comparison removes about half of the remaining sorted search space."]
].map(([id,week,topic,q,a,b,c,why])=>({id,week,topic,q,a,choices:[a,b,c],why}));


for(const [i,w] of curriculum.weeks.entries()){
  const d=w.dsa;
  studyCards.push({id:"dsa-"+(i+1),week:i+1,topic:"DSA · "+d.topic,q:d.q,a:d.options[0],choices:d.options,why:d.why});
  studyCards.push({id:"case-"+(i+1),week:i+1,topic:w.topic,q:w.q,a:w.options[0],choices:w.options,why:w.a});
}
