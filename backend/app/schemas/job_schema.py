from pydantic import BaseModel, ConfigDict


class JobCreate(BaseModel):
    title: str
    description: str
    required_skills: str
    preferred_skills: str = ""


class JobResponse(JobCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)