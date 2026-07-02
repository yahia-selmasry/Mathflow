"""Strips server-internal fields before sending user data to the client."""


def serialize_user(user) -> dict:
    return {
        "id": str(user.id),
        "email": user.email,
        "displayName": user.display_name,
        "grade": user.grade,
        "hobbyPreference": user.hobby_preference,
    }
