/* Generated from the real source files of each repository (exact line ranges). */
window.SNIPPETS = {
 "inv_read": {
  "file": "src/Inventory.Api/Services/StockService.cs",
  "url": "https://github.com/Rayyan167/inventory-management-system/blob/main/src/Inventory.Api/Services/StockService.cs#L77-L88",
  "segs": [
   {
    "from": 77,
    "lines": [
     "for (int attempt = 1; ; attempt++)",
     "{",
     "    // Tracked read: EF Core remembers the original Version (xmin) for the concurrency check.",
     "    Product product = await _db.Products.FirstOrDefaultAsync(p => p.Id == productId)",
     "                      ?? throw AppException.NotFound($\"Product {productId} was not found.\");",
     "",
     "    int previousQuantity = product.StockQuantity;",
     "",
     "    // long arithmetic so a huge stock-in cannot overflow int and wrap around to a negative number.",
     "    long newQuantity = type == StockMovementType.StockIn",
     "        ? (long)previousQuantity + quantity",
     "        : (long)previousQuantity - quantity;"
    ]
   }
  ],
  "plain": false
 },
 "inv_conflict": {
  "file": "src/Inventory.Api/Services/StockService.cs",
  "url": "https://github.com/Rayyan167/inventory-management-system/blob/main/src/Inventory.Api/Services/StockService.cs#L90-L95",
  "segs": [
   {
    "from": 90,
    "lines": [
     "if (newQuantity < 0)",
     "{",
     "    // 409 Conflict: the request is well-formed, but it conflicts with the current state.",
     "    throw AppException.Conflict(",
     "        $\"Insufficient stock for '{product.Name}': requested {quantity}, but only {previousQuantity} available.\");",
     "}"
    ]
   }
  ],
  "plain": false
 },
 "inv_save": {
  "file": "src/Inventory.Api/Services/StockService.cs",
  "url": "https://github.com/Rayyan167/inventory-management-system/blob/main/src/Inventory.Api/Services/StockService.cs#L118-L121",
  "segs": [
   {
    "from": 118,
    "lines": [
     "try",
     "{",
     "    // One call = one transaction: UPDATE \"Products\" ... WHERE xmin = ...; INSERT INTO \"StockMovements\" ...",
     "    await _db.SaveChangesAsync();"
    ]
   }
  ],
  "plain": false
 },
 "inv_retry": {
  "file": "src/Inventory.Api/Services/StockService.cs",
  "url": "https://github.com/Rayyan167/inventory-management-system/blob/main/src/Inventory.Api/Services/StockService.cs#L145-L155",
  "segs": [
   {
    "from": 145,
    "lines": [
     "catch (DbUpdateConcurrencyException) when (attempt < MaxAttempts)",
     "{",
     "    // Another request changed this product between our read and our write.",
     "    // Nothing was saved (the transaction was rolled back). Forget our stale copies",
     "    // and go round the loop again with fresh data.",
     "    _logger.LogInformation(",
     "        \"Concurrency conflict on product {ProductId} (attempt {Attempt} of {MaxAttempts}); retrying.\",",
     "        productId, attempt, MaxAttempts);",
     "    _db.ChangeTracker.Clear();",
     "}",
     "// On the last attempt the exception is not caught here; ExceptionHandlingMiddleware returns 409."
    ]
   }
  ],
  "plain": false
 },
 "inv_db": {
  "file": "src/Inventory.Api/Data/AppDbContext.cs",
  "url": "https://github.com/Rayyan167/inventory-management-system/blob/main/src/Inventory.Api/Data/AppDbContext.cs#L51-L60",
  "segs": [
   {
    "from": 51,
    "lines": [
     "// Optimistic concurrency: map Version to PostgreSQL's system column \"xmin\" (see Product.Version).",
     "entity.Property(p => p.Version).IsRowVersion();",
     "",
     "// Last line of defence: even a bug in our C# code (or a manual SQL statement)",
     "// cannot store negative stock, a negative price or a negative threshold.",
     "entity.ToTable(table =>",
     "{",
     "    table.HasCheckConstraint(\"CK_Products_StockQuantity_NonNegative\", \"\\\"StockQuantity\\\" >= 0\");",
     "    table.HasCheckConstraint(\"CK_Products_UnitPrice_NonNegative\", \"\\\"UnitPrice\\\" >= 0\");",
     "    table.HasCheckConstraint(\"CK_Products_MinimumStockThreshold_NonNegative\", \"\\\"MinimumStockThreshold\\\" >= 0\");"
    ]
   }
  ],
  "plain": false
 },
 "doc_chunk": {
  "file": "backend/apps/documents/chunking.py",
  "url": "https://github.com/Rayyan167/document-intelligence-chat/blob/main/backend/apps/documents/chunking.py#L90-L109",
  "segs": [
   {
    "from": 90,
    "lines": [
     "def chunk_pages(",
     "    pages: Iterable[PageText],",
     "    document_id=None,",
     "    chunk_size: int | None = None,",
     "    overlap: int | None = None,",
     "    min_chars: int | None = None,",
     ") -> list[Chunk]:",
     "    chunk_size = settings.CHUNK_SIZE if chunk_size is None else chunk_size",
     "    overlap = settings.CHUNK_OVERLAP if overlap is None else overlap",
     "    min_chars = settings.MIN_CHUNK_CHARS if min_chars is None else min_chars",
     "",
     "    chunks: list[Chunk] = []",
     "    for page in pages:",
     "        for piece in split_text(page.text, chunk_size, overlap):",
     "            if not is_meaningful(piece, min_chars):",
     "                continue",
     "            chunks.append(",
     "                Chunk(document_id=document_id, page_number=page.page_number, chunk_index=len(chunks), content=piece)",
     "            )",
     "    return chunks"
    ]
   }
  ],
  "plain": false
 },
 "doc_store": {
  "file": "backend/apps/chat/retrieval.py",
  "url": "https://github.com/Rayyan167/document-intelligence-chat/blob/main/backend/apps/chat/retrieval.py#L10-L20",
  "segs": [
   {
    "from": 10,
    "lines": [
     "On PostgreSQL the database ranks with pgvector (cosine distance operator `<=>`):",
     "",
     "    SELECT ... FROM documents_documentchunk JOIN documents_document ...",
     "    WHERE owner_id = %s AND document_id IN (...) AND status = 'completed'",
     "    ORDER BY embedding <=> %s::vector LIMIT k            -- CosineDistance() in the ORM",
     "",
     "The HNSW index (vector_cosine_ops) makes that ORDER BY ... LIMIT fast. One raw SQL line is",
     "needed: with a WHERE filter, an HNSW scan can return fewer than k rows (it finds the nearest",
     "ef_search candidates first and filters afterwards). pgvector >= 0.8 fixes this with",
     "`SET LOCAL hnsw.iterative_scan = relaxed_order`, which the ORM cannot express, so it is sent",
     "with cursor.execute() inside the same transaction (setting PGVECTOR_ITERATIVE_SCAN, \"\" = off)."
    ]
   }
  ],
  "plain": true
 },
 "doc_retrieve": {
  "file": "backend/apps/chat/retrieval.py",
  "url": "https://github.com/Rayyan167/document-intelligence-chat/blob/main/backend/apps/chat/retrieval.py#L52-L103",
  "segs": [
   {
    "from": 52,
    "lines": [
     "def _base_queryset(owner, document_ids):",
     "    return DocumentChunk.objects.filter(",
     "        document__owner=owner,",
     "        document_id__in=list(document_ids),",
     "        document__status=Document.Status.COMPLETED,",
     "    ).select_related(\"document\")"
    ]
   },
   {
    "from": 85,
    "lines": [
     "    queryset = _base_queryset(owner, document_ids)",
     "    if uses_pgvector():",
     "        with transaction.atomic():",
     "            mode = settings.PGVECTOR_ITERATIVE_SCAN",
     "            if mode in ALLOWED_ITERATIVE_SCAN:  # whitelisted value, never user input",
     "                with connection.cursor() as cursor:",
     "                    cursor.execute(f\"SET LOCAL hnsw.iterative_scan = {mode}\")",
     "            rows = list(",
     "                queryset.annotate(distance=CosineDistance(\"embedding\", query_vector)).order_by(\"distance\")[:top_k]",
     "            )",
     "        results = [_to_result(row, 1.0 - row.distance) for row in rows]"
    ]
   },
   {
    "from": 103,
    "lines": [
     "    return [r for r in results if r.similarity >= min_similarity]"
    ]
   }
  ],
  "plain": false
 },
 "res_match": {
  "file": "apps/ai_engine/matching.py",
  "url": "https://github.com/Rayyan167/ai-resume-intelligence/blob/main/apps/ai_engine/matching.py#L45-L71",
  "segs": [
   {
    "from": 45,
    "lines": [
     "for requirement in requirements:",
     "    key = normalize_skill(requirement)",
     "    exact = by_key.get(key)",
     "    if exact is not None:",
     "        results.append(",
     "            RequirementMatch(",
     "                requirement=requirement,",
     "                match_type=EXACT,",
     "                matched_skill=exact.name,",
     "                similarity=1.0,",
     "                explanation=f\"Resume lists '{exact.name}'.\",",
     "            )",
     "        )",
     "        continue"
    ]
   },
   {
    "from": 60,
    "lines": [
     "    best_skill, best_score = None, None",
     "    req_vec = requirement_vectors.get(requirement)",
     "    if req_vec is not None:",
     "        for skill in candidate_skills:",
     "            skill_vec = skill_vectors.get(skill.name)",
     "            if skill_vec is None:",
     "                continue",
     "            score = cosine_similarity(req_vec, skill_vec)",
     "            if best_score is None or score > best_score:",
     "                best_skill, best_score = skill, score",
     "",
     "    if best_skill is not None and best_score >= threshold:"
    ]
   }
  ],
  "plain": false
 },
 "res_score": {
  "file": "apps/ai_engine/scoring.py",
  "url": "https://github.com/Rayyan167/ai-resume-intelligence/blob/main/apps/ai_engine/scoring.py#L21-L188",
  "segs": [
   {
    "from": 21,
    "lines": [
     "BASE_WEIGHTS = {\"required_technical\": 0.50, \"preferred\": 0.20, \"experience\": 0.20, \"education\": 0.10}"
    ]
   },
   {
    "from": 181,
    "lines": [
     "    applicable_weight = sum(BASE_WEIGHTS[name] for name, cat in categories.items() if cat[\"applicable\"])",
     "    total = 0.0",
     "    for name, cat in categories.items():",
     "        cat[\"weight\"] = BASE_WEIGHTS[name]",
     "        if cat[\"applicable\"]:",
     "            cat[\"effective_weight\"] = round(BASE_WEIGHTS[name] / applicable_weight, 4)",
     "            cat[\"contribution\"] = round(cat[\"effective_weight\"] * cat[\"score\"] * 100, 2)",
     "            total += BASE_WEIGHTS[name] / applicable_weight * cat[\"score\"] * 100"
    ]
   }
  ],
  "plain": false
 },
 "rad_ingest": {
  "file": "backend/jobs/services/ingestion.py",
  "url": "https://github.com/Rayyan167/remote-job-radar/blob/main/backend/jobs/services/ingestion.py#L55-L65",
  "segs": [
   {
    "from": 55,
    "lines": [
     "data = serializer.validated_data",
     "title = data[\"title\"].strip()[:300]",
     "company = data[\"company\"].strip()[:200]",
     "url = data[\"url\"].strip()",
     "tags = [tag.strip() for tag in data[\"tags\"] if tag.strip()][:30]",
     "description = html_to_text(data[\"description\"])[:MAX_DESCRIPTION_CHARS]",
     "fingerprint = make_fingerprint(company, title)",
     "",
     "if is_duplicate(url, fingerprint, seen_urls, seen_fingerprints):",
     "    run.duplicate_count += 1",
     "    continue"
    ]
   }
  ],
  "plain": false
 },
 "rad_dedupe": {
  "file": "backend/jobs/services/text_utils.py",
  "url": "https://github.com/Rayyan167/remote-job-radar/blob/main/backend/jobs/services/text_utils.py#L26-L34",
  "segs": [
   {
    "from": 26,
    "lines": [
     "def make_fingerprint(company, title):",
     "    \"\"\"",
     "    Build a stable id for \"this company's job with this title\".",
     "",
     "    The same job is often posted on several boards with different URLs; the fingerprint lets",
     "    us notice that. sha256 gives a fixed 64-character string that fits in the database column.",
     "    \"\"\"",
     "    key = f\"{normalise_for_fingerprint(company)}|{normalise_for_fingerprint(title)}\"",
     "    return hashlib.sha256(key.encode(\"utf-8\")).hexdigest()"
    ]
   }
  ],
  "plain": false
 },
 "rad_score": {
  "file": "backend/jobs/services/scoring.py",
  "url": "https://github.com/Rayyan167/remote-job-radar/blob/main/backend/jobs/services/scoring.py#L50-L66",
  "segs": [
   {
    "from": 50,
    "lines": [
     "total = 0",
     "reasons = []",
     "matched_a_skill = False",
     "for rule in keywords:",
     "    where = places.get(rule.match_in, \"\")",
     "    if contains_keyword(where, rule.keyword):",
     "        total += rule.weight",
     "        sign = \"+\" if rule.weight >= 0 else \"\"",
     "        reasons.append(f\"{sign}{rule.weight} {rule.keyword} ({rule.match_in})\")",
     "        if rule.match_in == SkillKeyword.MatchIn.TEXT and rule.weight > 0:",
     "            matched_a_skill = True",
     "",
     "if not matched_a_skill:",
     "    return ScoreResult(score=MIN_SCORE, reasons=[\"no matching skills\"])",
     "",
     "clamped = max(MIN_SCORE, min(MAX_SCORE, total))",
     "return ScoreResult(score=clamped, reasons=reasons)"
    ]
   }
  ],
  "plain": false
 }
};
