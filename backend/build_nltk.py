"""
Build-time NLTK corpus downloader for Render / production deployments.
"""

import nltk

CORPORA = [
    "punkt",
    "punkt_tab",
    "stopwords",
    "wordnet",
    "vader_lexicon",
    "averaged_perceptron_tagger",
    "averaged_perceptron_tagger_eng",
    "omw-1.4",
]


def download_corpora():
    for corpus in CORPORA:
        try:
            nltk.download(corpus, quiet=True)
            print(f"[NLTK] Downloaded {corpus}")
        except Exception as exc:
            print(f"[NLTK] Warning downloading {corpus}: {exc}")


if __name__ == "__main__":
    download_corpora()
