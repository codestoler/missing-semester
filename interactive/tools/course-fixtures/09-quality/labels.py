def initials(person):
    """Return uppercase initials; a blank name has no initials."""
    if not person.strip():
        return "?"
    return "".join(word[0].upper() for word in person.split())
