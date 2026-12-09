"""
NLP Text Preprocessing Module.
Handles cleaning, contraction expansion, tokenization,
stop-word removal, POS tagging, and lemmatization.
"""

import re
import string
import nltk
from nltk.corpus import stopwords, wordnet
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk import pos_tag
from nltk.stem import WordNetLemmatizer

# Contractions mapping for text normalization
CONTRACTIONS = {
    "can't": "cannot",
    "won't": "will not",
    "n't": " not",
    "'re": " are",
    "'s": " is",
    "'d": " would",
    "'ll": " will",
    "'ve": " have",
    "'m": " am",
    "it's": "it is",
    "that's": "that is",
    "there's": "there is",
    "what's": "what is",
    "let's": "let us"
}

class TextPreprocessor:
    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        try:
            self.stop_words = set(stopwords.words('english'))
        except Exception:
            nltk.download('stopwords', quiet=True)
            self.stop_words = set(stopwords.words('english'))

    def expand_contractions(self, text: str) -> str:
        """Expand contractions like don't -> do not."""
        for contraction, expansion in CONTRACTIONS.items():
            text = re.sub(rf"\b{re.escape(contraction)}\b", expansion, text, flags=re.IGNORECASE)
            text = text.replace(contraction, expansion)
        return text

    def clean_text(self, text: str) -> str:
        """Normalize whitespaces, expand contractions, and remove unwanted control characters."""
        if not text:
            return ""
        text = text.strip()
        text = self.expand_contractions(text)
        # Normalize excessive spaces and newlines
        text = re.sub(r'\s+', ' ', text)
        return text

    def tokenize_sentences(self, text: str) -> list[str]:
        """Split text into sentences using NLTK sent_tokenize."""
        cleaned = self.clean_text(text)
        if not cleaned:
            return []
        try:
            return sent_tokenize(cleaned)
        except Exception:
            nltk.download('punkt', quiet=True)
            nltk.download('punkt_tab', quiet=True)
            return sent_tokenize(cleaned)

    def tokenize_words(self, text: str) -> list[str]:
        """Extract word tokens from text."""
        cleaned = self.clean_text(text)
        if not cleaned:
            return []
        try:
            return word_tokenize(cleaned)
        except Exception:
            nltk.download('punkt', quiet=True)
            nltk.download('punkt_tab', quiet=True)
            return word_tokenize(cleaned)

    def _get_wordnet_pos(self, treebank_tag: str):
        """Map POS tag to first character lemmatize() accepts."""
        if treebank_tag.startswith('J'):
            return wordnet.ADJ
        elif treebank_tag.startswith('V'):
            return wordnet.VERB
        elif treebank_tag.startswith('N'):
            return wordnet.NOUN
        elif treebank_tag.startswith('R'):
            return wordnet.ADV
        else:
            return wordnet.NOUN

    def lemmatize_tokens(self, tokens: list[str]) -> list[str]:
        """POS tag tokens and lemmatize accurately."""
        if not tokens:
            return []
        try:
            tagged = pos_tag(tokens)
        except Exception:
            nltk.download('averaged_perceptron_tagger', quiet=True)
            nltk.download('averaged_perceptron_tagger_eng', quiet=True)
            tagged = pos_tag(tokens)

        lemmatized = []
        for word, tag in tagged:
            wn_pos = self._get_wordnet_pos(tag)
            lemmatized.append(self.lemmatizer.lemmatize(word.lower(), pos=wn_pos))
        return lemmatized

    def preprocess(self, text: str) -> dict:
        """
        Execute full preprocessing pipeline on input text:
        Raw text -> Cleaning -> Tokenization -> Stop-word removal -> Lemmatization.
        """
        raw_text = text or ""
        cleaned = self.clean_text(raw_text)
        sentences = self.tokenize_sentences(cleaned)
        all_tokens = self.tokenize_words(cleaned)

        # Content tokens (exclude punctuation and digits)
        word_tokens = [w for w in all_tokens if any(c.isalpha() for c in w)]

        # Filtered tokens (lowercased without stopwords or punctuation)
        filtered_tokens = [
            w.lower() for w in word_tokens 
            if w.lower() not in self.stop_words and w.lower() not in string.punctuation and len(w) > 1
        ]

        # Lemmatized content words
        lemmatized_tokens = self.lemmatize_tokens(filtered_tokens)

        return {
            "raw_text": raw_text,
            "cleaned_text": cleaned,
            "sentence_count": len(sentences),
            "sentences": sentences,
            "word_count": len(word_tokens),
            "all_tokens": all_tokens,
            "filtered_tokens": filtered_tokens,
            "lemmatized_tokens": lemmatized_tokens,
            "vocabulary_size": len(set(lemmatized_tokens))
        }
