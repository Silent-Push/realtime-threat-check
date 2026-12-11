-- Manual RBL lookup test, the key comes from the environment, never from this file:
--   docker exec vector lua5.4 test_dns_lookup.lua some-domain.com
local key = os.getenv("THREATCHECK_KEY") or error("THREATCHECK_KEY is not set")
local rbl_type = os.getenv("TYPE") or "iofa"
local rbl_server = os.getenv("RBL_SERVER") or "rbl.threatcheck.silentpush.com"
local domain = arg and arg[1] or "wrap-art.ru"
local query = domain .. ".name." .. key .. "." .. rbl_type .. "." .. rbl_server
print("query: " .. domain .. ".name.<KEY>." .. rbl_type .. "." .. rbl_server)

-- same resolver order as transforms/5_threat_check.yaml (keep in sync):
-- RBL_RESOLVERS, then /etc/resolv.conf, then 127.0.0.11 (Docker's embedded DNS)
local servers = {}
for s in string.gmatch(os.getenv("RBL_RESOLVERS") or "", "[^,%s]+") do
	table.insert(servers, s)
end
if #servers == 0 then
	local f = io.open("/etc/resolv.conf", "r")
	if f then
		for line in f:lines() do
			local ns = string.match(line, "^%s*nameserver%s+(%S+)")
			if ns then table.insert(servers, ns) end
		end
		f:close()
	end
end
if #servers == 0 then servers = {"127.0.0.11"} end
print("resolvers: " .. table.concat(servers, ", "))

local Resolver = require("dns.resolver")
local resolver = Resolver.new({servers[1]}, 5)
for i = 2, #servers do
	resolver:addServer(servers[i])
end

local records, err = resolver:resolveRaw(query, "*")
if not records then
	print("error: " .. tostring(err):gsub(key:gsub("%W", "%%%0"), "<KEY>"))
	os.exit(1)
end
print("answers: " .. #records.answers)
for _, record in pairs(records.answers) do
	-- readable content when parsed, otherwise the raw answer as hex
	local raw = (record.rawdata or ""):gsub(".", function(c) return string.format("%02x", c:byte()) end)
	print(record.type, record.content or ("hex " .. raw))
end
