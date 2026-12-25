package com.creelbox.app

import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class ContractFixturesTest {
    private val fixturesDir = File("../../tests/fixtures/contract")

    private fun extractTopLevelKeys(json: String): Set<String> {
        val keys = mutableSetOf<String>()
        var depth = 0
        var i = 0
        while (i < json.length) {
            when (json[i]) {
                '{', '[' -> depth += 1
                '}', ']' -> depth -= 1
                '"' -> {
                    val start = i + 1
                    i += 1
                    while (i < json.length && json[i] != '"') {
                        if (json[i] == '\\') i += 1
                        i += 1
                    }
                    val token = json.substring(start, i)
                    if (depth == 1) {
                        var j = i + 1
                        while (j < json.length && json[j].isWhitespace()) j += 1
                        if (j < json.length && json[j] == ':') {
                            keys.add(token)
                        }
                    }
                }
            }
            i += 1
        }
        return keys
    }

    private fun validate(json: String, required: Set<String>) {
        val keys = extractTopLevelKeys(json)
        val missing = required.filter { it !in keys }
        require(missing.isEmpty()) { "Missing required contract fields: $missing" }
    }

    @Test
    fun `probe-video fixture satisfies contract and rejects missing field (M-136)`() {
        val text = File(fixturesDir, "probe-video.json").readText()
        val required = setOf("ok", "kind", "extractor", "extractorKey", "webpageUrl", "title", "formats")
        validate(text, required)

        val broken = text.replace(Regex(""""kind"\s*:\s*"video"\s*,?"""), "")
        var threw = false
        try {
            validate(broken, required)
        } catch (_: IllegalArgumentException) {
            threw = true
        }
        assertTrue("Expected missing field to fail validation", threw)
    }

    @Test
    fun `download-result fixture satisfies contract and rejects missing field (M-136)`() {
        val text = File(fixturesDir, "download-result.json").readText()
        val required = setOf("ok", "jobId", "runId", "savedUri", "savedPath", "filename", "mimeType", "fileSize", "finishedAt")
        validate(text, required)

        val broken = text.replace(Regex(""""jobId"\s*:\s*"[^"]*"\s*,?"""), "")
        var threw = false
        try {
            validate(broken, required)
        } catch (_: IllegalArgumentException) {
            threw = true
        }
        assertTrue("Expected missing field to fail validation", threw)
    }
}
