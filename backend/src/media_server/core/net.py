import socket


def lan_ip() -> str | None:
    """IP of the interface used for the default route (the address other machines on the LAN would use)."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))      # UDP connect sends nothing, it only selects the route
            return s.getsockname()[0]
    except OSError:
        return None
