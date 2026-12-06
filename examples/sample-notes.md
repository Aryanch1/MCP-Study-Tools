# Computer Networks — Study Notes

## Network Basics

A computer network connects two or more devices so they can share data and resources with each other. Networks range from a small home setup linking a laptop and a printer to the global internet linking billions of devices. Every network relies on agreed rules so that devices made by different companies can still understand each other.

## Key Terms

Protocol: a set of rules that governs how data is formatted, transmitted, and received between devices on a network.
Packet: a small unit of data that is routed across a network, carrying part of a message plus addressing information.
Router: a device that forwards packets between different networks and chooses the best available path for each packet.
Switch: a device that connects devices within one local network and forwards data only to the intended recipient.
IP Address: a numeric label assigned to each device on a network, used to identify where packets should be delivered.
DNS: the system that translates human readable domain names into the IP addresses that computers use to reach each other.
Bandwidth: the maximum rate at which data can be transferred over a network connection, usually measured in bits per second.
Latency: the delay between sending a request and receiving a response, usually measured in milliseconds.

## How Packets Travel

When a computer sends a message, the message is broken into packets at the sending device. Each packet carries the destination IP address so routers along the way know where to forward it. Routers examine the destination address and pass the packet toward the network that owns that address. Packets from the same message may travel by different routes and arrive out of order. The receiving device uses sequence numbers inside the packets to reassemble the original message correctly. If a packet is lost on the way, reliable protocols detect the gap and ask the sender to transmit that packet again.

Q: Why is data broken into packets instead of being sent as one large block?
A: Packets let many devices share the same links fairly, and if one packet is lost only that small piece needs to be sent again.

Q: What does DNS do when you type a website name into a browser?
A: DNS looks up the name and returns the IP address of the server, so the browser knows where to send its request.

## Review Points

Reliable delivery matters because a single missing packet can corrupt a file or break a video call. Networks balance speed against reliability every time data moves from one device to another. Understanding packets, addressing, and routing explains most of what happens when any two computers communicate.
