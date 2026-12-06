def calculate_score(resume_text: str, job_description: str) -> float:
    """
    Temporary scoring function.

    We will replace this with the real
    TF-IDF + skill matching algorithm later.
    """

    if not resume_text or not job_description:
        return 0.0

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.services.skill_service import extract_skills


def calculate_text_similarity(
    resume_text: str,
    job_description: str
) -> float:

    if not resume_text or not job_description:
        return 0.0

    documents = [
        resume_text.lower(),
        job_description.lower()
    ]

    vectorizer = TfidfVectorizer(
        stop_words="english"
    )

    matrix = vectorizer.fit_transform(documents)

    similarity = cosine_similarity(
        matrix[0:1],
        matrix[1:2]
    )[0][0]

    return similarity * 100


def calculate_score(
    resume_text: str,
    job_description: str,
    required_skills: str = ""
):

    resume_skills = set(
        extract_skills(resume_text)
    )

    required_skill_list = [
        skill.strip().lower()
        for skill in required_skills.split(",")
        if skill.strip()
    ]

    required_skills_set = set(required_skill_list)

    matched_skills = sorted(
        resume_skills.intersection(required_skills_set)
    )

    missing_skills = sorted(
        required_skills_set - resume_skills
    )

    if required_skills_set:
        skill_score = (
            len(matched_skills)
            / len(required_skills_set)
        ) * 100
    else:
        skill_score = 0

    similarity_score = calculate_text_similarity(
        resume_text,
        job_description
    )

    final_score = (
        skill_score * 0.70
        +
        similarity_score * 0.30
    )

    return {
        "score": round(final_score, 2),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "skill_score": round(skill_score, 2),
        "similarity_score": round(similarity_score, 2)
    }